import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function GET(_request:Request,{params}:{params:Promise<{releaseId:string}>}){
 const {releaseId}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(releaseId))return NextResponse.json({error:"Invalid release."},{status:400});
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.redirect(new URL("/login?next=/downloads",process.env.NEXT_PUBLIC_SITE_URL||"https://ab-dev-studio.vercel.app"));
 const {data:release,error}=await supabase.from("product_releases").select("id,download_url,published,products!inner(is_public,is_paid,download_enabled)").eq("id",releaseId).eq("published",true).single();
 if(error||!release)return NextResponse.json({error:"This release is not available."},{status:404});
 const product=(release as any).products;
 if(!product?.is_public||product.is_paid||!product.download_enabled)return NextResponse.json({error:"This download is currently unavailable."},{status:403});
 const url=String(release.download_url||"");
 try{const parsed=new URL(url);if(parsed.protocol!=="https:")throw new Error();}catch{return NextResponse.json({error:"The release download link is not configured securely."},{status:503});}
 const {error:trackError}=await supabase.rpc("record_product_download",{p_release_id:releaseId});
 if(trackError)return NextResponse.json({error:"Download could not be verified. Please try again."},{status:403});
 return NextResponse.redirect(url);
}