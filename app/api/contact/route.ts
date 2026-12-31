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
  const {data:inquiry,error}=await db.from("contact_inquiries").insert({user_id:user.id,name,email,company,inquiry_type,message}).select("id").single();
  if(error)throw error;

  // Email delivery is optional until the owner configures a verified sender and Resend API key.
  let emailSent=false;
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.CONTACT_FROM_EMAIL;
  if(apiKey&&from){
    try{
      const response=await fetch("https://api.resend.com/emails",{
        method:"POST",
        headers:{"authorization":`Bearer ${apiKey}`,"content-type":"application/json"},
        body:JSON.stringify({
          from,
          to:["karanbhusal29@gmail.com","abishekoffical3@gmail.com"],
          subject:`New AB DEV STUDIO inquiry: ${inquiry_type}`,
          text:`New contact inquiry received.\\n\\nName: ${name}\\nEmail: ${email}\\nCompany: ${company||"Not provided"}\\nType: ${inquiry_type}\\nInquiry ID: ${inquiry.id}\\n\\nMessage:\\n${message}`
        })
      });
      emailSent=response.ok;
    }catch{emailSent=false;}
  }
  return NextResponse.json({ok:true,email_sent:emailSent,inquiry_id:inquiry.id},{status:201});
 }catch{return NextResponse.json({error:"We could not submit your inquiry. Please try again later."},{status:500});}
}
