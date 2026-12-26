import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
async function adminGate(){
  const db=await createClient();const {data:{user}}=await db.auth.getUser();
  if(!user)return {ok:false as const,response:NextResponse.json({error:"Unauthorized"},{status:401})};
  if(user.app_metadata?.role!=="admin")return {ok:false as const,response:NextResponse.json({error:"Forbidden"},{status:403})};
  return {ok:true as const,user,db};
}
export async function GET(){
  const gate=await adminGate();if(!gate.ok)return gate.response;
  const [products,releases]=await Promise.all([
    gate.db.from("products").select("id,name,slug").order("name"),
    gate.db.from("product_releases").select("id,product_id,version,channel,release_notes,download_url,checksum_sha256,published,released_at").order("created_at",{ascending:false})
  ]);
  if(products.error||releases.error)return NextResponse.json({error:"Unable to load release data."},{status:500});
  return NextResponse.json({products:products.data,releases:releases.data});
}
export async function POST(request:Request){
  const gate=await adminGate();if(!gate.ok)return gate.response;
  try{
    const b=await request.json();const product_id=String(b.product_id||"");const version=String(b.version||"").trim();const channel=String(b.channel||"stable");
    const release_notes=String(b.release_notes||"").trim();const download_url=String(b.download_url||"").trim()||null;const checksum_sha256=String(b.checksum_sha256||"").trim()||null;const published=Boolean(b.published);
    if(!product_id||!/^v?\d+\.\d+\.\d+([-.][a-zA-Z0-9.-]+)?$/.test(version)||!["stable","beta","alpha"].includes(channel)||release_notes.length>12000||download_url&&(!download_url.startsWith("https://")||download_url.length>2000)||checksum_sha256&&!/^[a-f0-9]{64}$/i.test(checksum_sha256))
      return NextResponse.json({error:"Please check the release fields."},{status:400});
    const {data,error}=await gate.db.from("product_releases").insert({product_id,version,channel,release_notes,download_url,checksum_sha256,published,released_at:published?new Date().toISOString():null}).select("*").single();
    if(error)throw error;
    await gate.db.from("audit_logs").insert({actor_id:gate.user.id,action:"product_release.created",resource_type:"product_release",resource_id:data.id});
    return NextResponse.json({release:data},{status:201});
  }catch{return NextResponse.json({error:"Unable to create release. The version may already exist."},{status:400});}
}
