import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function GET(){
  const db=await createClient();const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
  if(user.app_metadata?.role!=="admin")return NextResponse.json({error:"Forbidden"},{status:403});
  const {data,error}=await db.from("contact_inquiries").select("id,name,email,company,inquiry_type,message,status,created_at").order("created_at",{ascending:false}).limit(100);
  if(error)return NextResponse.json({error:"Unable to load inquiries."},{status:500});
  return NextResponse.json({inquiries:data});
}
