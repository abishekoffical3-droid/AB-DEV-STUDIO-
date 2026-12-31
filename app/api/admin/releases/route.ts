import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";

async function adminGate(){
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user)return {ok:false as const,response:NextResponse.json({error:"Unauthorized"},{status:401})};
 if(user.app_metadata?.role!=="admin")return {ok:false as const,response:NextResponse.json({error:"Forbidden"},{status:403})};
 return {ok:true as const,user,db};
}
export async function GET(){
 const gate=await adminGate();if(!gate.ok)return gate.response;
 const [products,releases]=await Promise.all([
  gate.db.from("products").select("id,name,slug").order("name"),
  gate.db.from("product_releases").select("id,product_id,version,channel,release_notes,download_url,storage_path,file_name,file_size_bytes,checksum_sha256,published,released_at").order("created_at",{ascending:false})
 ]);
 if(products.error||releases.error)return NextResponse.json({error:"Unable to load release data."},{status:500});
 return NextResponse.json({products:products.data,releases:releases.data});
}
export async function POST(request:Request){
 const gate=await adminGate();if(!gate.ok)return gate.response;
 try{
  const b=await request.json();
  const product_id=String(b.product_id||""),version=String(b.version||"").trim(),channel=String(b.channel||"stable");
  const release_notes=String(b.release_notes||"").trim(),download_url=String(b.download_url||"").trim()||null;
  const storage_path=String(b.storage_path||"").trim()||null,file_name=String(b.file_name||"").trim()||null,file_size_bytes=Number(b.file_size_bytes||0);
  const checksum_sha256=String(b.checksum_sha256||"").trim()||null,published=Boolean(b.published);
  if(!/^[0-9a-f-]{36}$/i.test(product_id)||!/^v?\d+\.\d+\.\d+([-.][a-zA-Z0-9.-]+)?$/.test(version)||!["stable","beta","alpha"].includes(channel)||release_notes.length>12000||download_url&&(!download_url.startsWith("https://")||download_url.length>2000)||checksum_sha256&&!/^[a-f0-9]{64}$/i.test(checksum_sha256))return NextResponse.json({error:"Please check the release fields."},{status:400});
  if(storage_path&&(!storage_path.startsWith(product_id+"/")||storage_path.includes("..")||!file_name||!file_name.toLowerCase().endsWith(".apk")||!Number.isSafeInteger(file_size_bytes)||file_size_bytes<1||file_size_bytes>100*1024*1024))return NextResponse.json({error:"Invalid APK storage details."},{status:400});
  if(!storage_path&&!download_url)return NextResponse.json({error:"Upload an APK or provide an HTTPS release URL."},{status:400});
  if(storage_path){
   const {error:verifyError}=await gate.db.storage.from("control-hub-releases").createSignedUrl(storage_path,60);
   if(verifyError)return NextResponse.json({error:"Uploaded APK could not be verified in private storage."},{status:400});
  }
  const {data,error}=await gate.db.from("product_releases").insert({product_id,version,channel,release_notes,download_url,storage_path,file_name,file_size_bytes:file_size_bytes||null,checksum_sha256,published,released_at:published?new Date().toISOString():null,created_by:gate.user.id}).select("*").single();
  if(error)throw error;
  await gate.db.from("audit_logs").insert({actor_id:gate.user.id,action:"product_release.created",resource_type:"product_release",resource_id:data.id});
  return NextResponse.json({release:data},{status:201});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to create release. The version may already exist."},{status:400});}
}
export async function PATCH(request:Request){
 const gate=await adminGate();if(!gate.ok)return gate.response;
 try{
  const b=await request.json(),id=String(b.id||""),version=String(b.version||"").trim(),channel=String(b.channel||"stable");
  const checksum_sha256=String(b.checksum_sha256||"").trim()||null;
  if(!/^[0-9a-f-]{36}$/i.test(id)||!/^v?\d+\.\d+\.\d+([-.][a-zA-Z0-9.-]+)?$/.test(version)||!["stable","beta","alpha"].includes(channel)||checksum_sha256&&!/^[a-f0-9]{64}$/i.test(checksum_sha256))return NextResponse.json({error:"Invalid release fields."},{status:400});
  const published=Boolean(b.published);
  const {data,error}=await gate.db.from("product_releases").update({version,channel,release_notes:String(b.release_notes||"").slice(0,12000),published,released_at:published?new Date().toISOString():null}).eq("id",id).select("*").single();
  if(error)throw error;
  await gate.db.from("audit_logs").insert({actor_id:gate.user.id,action:"product_release.updated",resource_type:"product_release",resource_id:id});
  return NextResponse.json({release:data});
 }catch{return NextResponse.json({error:"Unable to update release."},{status:400});}
}
export async function DELETE(request:Request){
 const gate=await adminGate();if(!gate.ok)return gate.response;
 try{
  const id=new URL(request.url).searchParams.get("id")||"";
  if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid release."},{status:400});
  const {error}=await gate.db.from("product_releases").update({published:false,download_url:null,released_at:null}).eq("id",id);
  if(error)throw error;
  await gate.db.from("audit_logs").insert({actor_id:gate.user.id,action:"product_release.unpublished",resource_type:"product_release",resource_id:id});
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Unable to unpublish release."},{status:400});}
}
