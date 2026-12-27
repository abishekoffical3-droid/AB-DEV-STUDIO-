import {createHash,randomUUID} from "node:crypto";
import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {createAdminClient} from "@/lib/supabase/admin";

export const runtime="nodejs";
const MAX_BYTES=5*1024*1024;

function validImage(bytes:Buffer,type:string){
  if(type==="image/jpeg")return bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  if(type==="image/png")return bytes.length>8&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(type==="image/webp")return bytes.length>12&&bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP";
  return false;
}

export async function POST(request:Request){
  let storagePath="";
  try{
    const origin=request.headers.get("origin");
    if(origin&&new URL(origin).origin!==new URL(request.url).origin)
      return NextResponse.json({error:"Invalid request origin."},{status:403});

    const db=await createClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user)return NextResponse.json({error:"Sign in before submitting payment proof."},{status:401});

    const form=await request.formData();
    const productId=String(form.get("product_id")||"");
    const payerName=String(form.get("payer_name")||"").trim();
    const reference=String(form.get("transaction_reference")||"").trim();
    const note=String(form.get("note")||"").trim();
    const upload=form.get("screenshot");
    if(!/^[0-9a-f-]{36}$/i.test(productId)||payerName.length<2||payerName.length>120||
       reference.length<4||reference.length>120||note.length>1000||!(upload instanceof File))
      return NextResponse.json({error:"Complete the payment details and attach a screenshot."},{status:400});
    if(upload.size<1||upload.size>MAX_BYTES)
      return NextResponse.json({error:"Screenshot must be smaller than 5 MB."},{status:400});

    const type=upload.type.toLowerCase();
    if(!["image/jpeg","image/png","image/webp"].includes(type))
      return NextResponse.json({error:"Only JPG, PNG or WEBP screenshots are accepted."},{status:415});
    const bytes=Buffer.from(await upload.arrayBuffer());
    if(!validImage(bytes,type))
      return NextResponse.json({error:"The uploaded file does not match a supported image format."},{status:415});

    const sha256=createHash("sha256").update(bytes).digest("hex");
    const extension=type==="image/jpeg"?"jpg":type==="image/png"?"png":"webp";
    const submissionFolder=randomUUID();
    storagePath=`${user.id}/${submissionFolder}/${randomUUID()}.${extension}`;
    const admin=createAdminClient();
    const {error:uploadError}=await admin.storage.from("payment-proofs").upload(storagePath,bytes,{
      contentType:type,cacheControl:"0",upsert:false
    });
    if(uploadError)throw new Error("Unable to securely store the payment screenshot.");

    const {data,error}=await db.rpc("submit_qr_payment",{
      p_product_id:productId,p_payer_name:payerName,p_transaction_reference:reference,
      p_note:note,p_screenshot_path:storagePath,p_screenshot_sha256:sha256
    });
    if(error){
      await admin.storage.from("payment-proofs").remove([storagePath]);
      storagePath="";
      const duplicate=/duplicate key|unique constraint/i.test(error.message);
      return NextResponse.json({error:duplicate?"This transaction reference or screenshot has already been submitted.":"Unable to submit this payment. Check the details and try again."},{status:duplicate?409:400});
    }
    return NextResponse.json({ok:true,submission_id:data,status:"pending",message:"Proof received. Download access stays locked until an administrator verifies the actual bank credit."},{status:201});
  }catch(error){
    if(storagePath){try{await createAdminClient().storage.from("payment-proofs").remove([storagePath]);}catch{}}
    return NextResponse.json({error:error instanceof Error?error.message:"Payment submission is temporarily unavailable."},{status:500});
  }
}
