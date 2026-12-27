import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {createAdminClient} from "@/lib/supabase/admin";

async function admin(){
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  return user?.app_metadata?.role==="admin"?db:null;
}

export async function GET(){
  const db=await admin();
  if(!db)return NextResponse.json({error:"Admin access required."},{status:403});
  const {data,error}=await db.from("payment_submissions")
    .select("id,payer_name,transaction_reference,note,status,created_at,reviewed_at,screenshot_path,product_orders!inner(id,amount_minor,currency,status,products(name))")
    .order("created_at",{ascending:false}).limit(200);
  if(error)return NextResponse.json({error:"Unable to load payment submissions."},{status:500});

  const storage=createAdminClient().storage.from("payment-proofs");
  const payments=await Promise.all((data||[]).map(async item=>{
    let screenshot_url:string|null=null;
    if(item.screenshot_path){
      const {data:signed}=await storage.createSignedUrl(item.screenshot_path,300);
      screenshot_url=signed?.signedUrl||null;
    }
    return {...item,screenshot_url};
  }));
  return NextResponse.json({payments});
}

export async function PATCH(request:Request){
  const db=await admin();
  if(!db)return NextResponse.json({error:"Admin access required."},{status:403});
  try{
    const body=await request.json();
    const id=String(body.id||"");
    const approve=body.approve===true;
    if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid payment submission."},{status:400});
    const {data,error}=await db.rpc("review_qr_payment",{p_submission_id:id,p_approve:approve});
    if(error)return NextResponse.json({error:"Payment could not be reviewed. Confirm the actual bank credit and ensure the submission is still pending."},{status:400});
    return NextResponse.json({ok:true,result:data});
  }catch{return NextResponse.json({error:"Unable to review payment."},{status:400});}
}
