import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function GET(){
  try{
    const db=await createClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
    if(user.app_metadata?.role!=="admin")return NextResponse.json({error:"Forbidden"},{status:403});
    const [users,inquiries,projects,tickets,products]=await Promise.all([
      db.from("profiles").select("id",{count:"exact",head:true}),
      db.from("contact_inquiries").select("id,name,email,inquiry_type,status,created_at").order("created_at",{ascending:false}).limit(10),
      db.from("project_requests").select("id",{count:"exact",head:true}),
      db.from("support_tickets").select("id",{count:"exact",head:true}),
      db.from("products").select("id",{count:"exact",head:true})
    ]);
    if(users.error||inquiries.error||projects.error||tickets.error||products.error)throw new Error("Admin data query failed.");
    return NextResponse.json({users:users.count||0,inquiries:inquiries.data,projectRequests:projects.count||0,supportTickets:tickets.count||0,products:products.count||0});
  }catch{return NextResponse.json({error:"Unable to load administration data."},{status:500});}
}
