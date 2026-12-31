import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";

export async function GET(request:Request,{params}:{params:Promise<{releaseId:string}>}){
 const {releaseId}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(releaseId))return NextResponse.json({error:"Invalid release."},{status:400});
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.redirect(new URL("/login?next=/downloads",new URL(request.url).origin));

 const {data:release,error}=await supabase.from("product_releases")
  .select("id,storage_path,download_url,published,products!inner(id,is_public,is_paid,download_enabled)")
  .eq("id",releaseId).eq("published",true).single();
 if(error||!release)return NextResponse.json({error:"This release is not available."},{status:404});
 const product=(release as any).products;
 if(!product?.is_public)return NextResponse.json({error:"This download is currently unavailable."},{status:403});
 if(product.is_paid){
  const {data:access}=await supabase.from("product_entitlements").select("id").eq("user_id",user.id).eq("product_id",product.id).or("expires_at.is.null,expires_at.gt."+new Date().toISOString()).maybeSingle();
  if(!access)return NextResponse.json({error:"A verified purchase is required to download this app."},{status:402});
 }else if(!product.download_enabled){
  return NextResponse.json({error:"This free download is currently disabled."},{status:403});
 }

 // Count only a download that has passed the same server-side entitlement checks.
 const {error:trackError}=await supabase.rpc("record_product_download",{p_release_id:releaseId});
 if(trackError)return NextResponse.json({error:"Download access could not be verified. Please try again."},{status:403});

 const storagePath=String((release as any).storage_path||"");
 if(storagePath){
  // A release may only serve a file from its own product folder in the private release bucket.
  if(!storagePath.startsWith(product.id+"/")||storagePath.includes("..")||storagePath.startsWith("/")){
   return NextResponse.json({error:"The release file path is invalid."},{status:500});
  }
  const {data,error:storageError}=await supabase.storage.from("control-hub-releases").createSignedUrl(storagePath,120,{download:true});
  if(storageError||!data?.signedUrl)return NextResponse.json({error:"The release file is not available right now."},{status:503});
  return NextResponse.redirect(data.signedUrl);
 }

 const url=String((release as any).download_url||"");
 try{const parsed=new URL(url);if(parsed.protocol!=="https:")throw new Error();}
 catch{return NextResponse.json({error:"The release file has not been uploaded or configured."},{status:503});}
 return NextResponse.redirect(url);
}
