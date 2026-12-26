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
  const {data,error}=await gate.db.from("site_content").select("id,content_key,content,updated_at").order("content_key");
  if(error)return NextResponse.json({error:"Unable to load site content."},{status:500});
  return NextResponse.json({items:data});
}
export async function POST(request:Request){
  const gate=await adminGate();if(!gate.ok)return gate.response;
  try{
    const b=await request.json();const content_key=String(b.content_key||"").trim();
    if(!/^[a-z0-9._-]{2,80}$/.test(content_key))return NextResponse.json({error:"Invalid content key."},{status:400});
    let value=b.content;if(typeof value==="string")value=JSON.parse(value);
    if(!value||typeof value!=="object"||Array.isArray(value))return NextResponse.json({error:"Content must be a JSON object."},{status:400});
    const {data,error}=await gate.db.from("site_content").upsert({content_key,content:value,updated_by:gate.user.id,updated_at:new Date().toISOString()},{onConflict:"content_key"}).select("id,content_key,content,updated_at").single();
    if(error)throw error;
    await gate.db.from("audit_logs").insert({actor_id:gate.user.id,action:"site_content.updated",resource_type:"site_content",resource_id:content_key});
    return NextResponse.json({item:data});
  }catch{return NextResponse.json({error:"Unable to save content. Check that the JSON is valid."},{status:400});}
}
