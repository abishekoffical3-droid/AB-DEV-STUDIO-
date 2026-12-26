import {NextResponse} from "next/server";
import {createClient as createSupabaseClient} from "@supabase/supabase-js";

export async function POST(request:Request){
  try{
    const body=await request.json();
    if(body.website)return NextResponse.json({ok:true});
    const name=String(body.name||"").trim();
    const email=String(body.email||"").trim();
    const company=String(body.company||"").trim();
    const inquiry_type=String(body.inquiry_type||"general");
    const message=String(body.message||"").trim();
    if(name.length<2||name.length>100||!email.includes("@")||!email.includes(".")||email.length>254||message.length<20||message.length>5000)
      return NextResponse.json({error:"Please check the form fields and try again."},{status:400});
    if(!["general","website","mobile","backend","collaboration","support"].includes(inquiry_type))
      return NextResponse.json({error:"Invalid inquiry type."},{status:400});
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if(!url||!key)return NextResponse.json({error:"Contact submissions are temporarily unavailable."},{status:503});
    const db=createSupabaseClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
    const {error}=await db.from("contact_inquiries").insert({name,email,company,inquiry_type,message});
    if(error)throw error;
    return NextResponse.json({ok:true});
  }catch{return NextResponse.json({error:"We could not submit your inquiry. Please try again later."},{status:500});}
}
