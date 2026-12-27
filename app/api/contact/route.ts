import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function POST(request:Request){
 try{
  const db=await createClient();const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in before contacting the studio."},{status:401});
  const body=await request.json();if(body.website)return NextResponse.json({ok:true});
  const name=String(body.name||"").trim(),email=String(user.email||"").trim(),company=String(body.company||"").trim(),inquiry_type=String(body.inquiry_type||"general"),message=String(body.message||"").trim();
  if(name.length<2||name.length>100||!email||message.length<20||message.length>5000)return NextResponse.json({error:"Please check the form fields."},{status:400});
  if(!["general","website","mobile","backend","collaboration","support"].includes(inquiry_type))return NextResponse.json({error:"Invalid inquiry type."},{status:400});
  const {error}=await db.from("contact_inquiries").insert({user_id:user.id,name,email,company,inquiry_type,message});
  if(error)throw error;
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:"We could not submit your inquiry. Please try again later."},{status:500});}
}
