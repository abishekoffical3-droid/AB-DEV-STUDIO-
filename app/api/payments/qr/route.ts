import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";

export async function POST(request:Request){
  try{
    const db=await createClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user)return NextResponse.json({error:"Sign in before submitting a payment reference."},{status:401});
    const body=await request.json();
    const productId=String(body.product_id||"");
    const payerName=String(body.payer_name||"").trim();
    const reference=String(body.transaction_reference||"").trim();
    const note=String(body.note||"").trim();
    if(!/^[0-9a-f-]{36}$/i.test(productId)||payerName.length<2||payerName.length>120||reference.length<4||reference.length>120||note.length>1000)
      return NextResponse.json({error:"Please check the payment details."},{status:400});
    const {data,error}=await db.rpc("submit_qr_payment",{p_product_id:productId,p_payer_name:payerName,p_transaction_reference:reference,p_note:note});
    if(error){
      const duplicate=/duplicate key|unique constraint/i.test(error.message);
      return NextResponse.json({error:duplicate?"That transaction reference has already been submitted.":"Unable to submit this payment reference. Check the product and details."},{status:duplicate?409:400});
    }
    return NextResponse.json({ok:true,submission_id:data,status:"pending"},{status:201});
  }catch{return NextResponse.json({error:"Payment submission is temporarily unavailable."},{status:500});}
}
