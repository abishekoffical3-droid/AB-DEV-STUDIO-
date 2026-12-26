import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function GET(){
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
  if(user.app_metadata?.role!=="admin")return NextResponse.json({error:"Forbidden"},{status:403});
  const {data,error}=await db.from("profiles").select("id,email,display_name,created_at,updated_at").order("created_at",{ascending:false}).limit(200);
  if(error)return NextResponse.json({error:"Unable to list user profiles."},{status:500});
  return NextResponse.json({users:data||[]});
}
