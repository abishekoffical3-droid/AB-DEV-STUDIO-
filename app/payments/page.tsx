"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {SiteFrame} from "@/components/site-frame";
import {BankQr} from "./bank-qr";
type Product={id:string;name:string;price_minor:number;currency:string};
export default function PaymentsPage(){
 const [products,setProducts]=useState<Product[]>([]);
 const [user,setUser]=useState<any>(null);
 const [product,setProduct]=useState("");
 const [payer,setPayer]=useState("");
 const [reference,setReference]=useState("");
 const [note,setNote]=useState("");
 const [screenshot,setScreenshot]=useState<File|null>(null);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 useEffect(()=>{
  fetch("/api/payments/products").then(r=>r.json()).then(j=>{setProducts(j.products||[]);if(j.products?.[0])setProduct(j.products[0].id);});
  import("@/lib/supabase/client").then(({createClient})=>createClient().auth.getUser().then(({data})=>setUser(data.user)));
 },[]);
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!screenshot)return setMessage("Please attach your payment screenshot.");
  setBusy(true);setMessage("");
  try{
   const body=new FormData();body.set("product_id",product);body.set("payer_name",payer);
   body.set("transaction_reference",reference);body.set("note",note);body.set("screenshot",screenshot);
   const r=await fetch("/api/payments/qr",{method:"POST",body});const j=await r.json();
   if(!r.ok)throw new Error(j.error);
   setMessage(j.message||"Payment proof submitted for review.");
   setReference("");setNote("");setScreenshot(null);
   const input=document.getElementById("payment-screenshot") as HTMLInputElement|null;if(input)input.value="";
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to submit payment proof.");}
  finally{setBusy(false);}
 }
 return <SiteFrame eyebrow="CUSTOMER CHECKOUT / QR PAYMENT" title="Pay by QR. Submit proof. Get verified access." description="Choose your product, pay the exact invoice amount, and upload the original payment confirmation screenshot. Paid downloads remain locked until the studio verifies the matching bank credit.">
  <section className="pay-security"><div><span className="pay-kicker">PAYMENT SECURITY</span><h2>Screenshot received does not mean payment confirmed.</h2><p>We check the transaction reference and uploaded image, then independently reconcile the payment against the receiving bank account before granting access.</p></div></section>
  <section className="pay-method pay-bank-live"><div className="pay-method-top"><span>01 / BANK QR PAYMENT</span></div><h2>Laxmi Sunrise Bank</h2><div className="pay-qr-frame"><BankQr/></div><p><b>Recipient name shown by this QR: SANJAY DARJI.</b> Check that the same recipient appears in your banking app before confirming the transfer. Pay only the exact amount shown for your selected product.</p><p className="pay-qr-note">Never share banking passwords, PINs, OTPs or card security codes. Keep your original bank confirmation for upload below.</p></section>
  <section className="pay-method"><div className="pay-method-top"><span>02 / SUBMIT PAYMENT PROOF</span></div><h2>Purchase verification</h2>
   {!user?<div className="market-login"><p>Sign in is required to create an order and submit payment proof.</p><Link className="inner-button" href="/login?next=/payments">Sign in to continue ↗</Link></div>:
   <form className="inner-form" onSubmit={submit}>
    <label>Paid product<select value={product} onChange={e=>setProduct(e.target.value)} required>{products.map(p=><option key={p.id} value={p.id}>{p.name} — {new Intl.NumberFormat("en-NP",{style:"currency",currency:p.currency||"NPR"}).format(p.price_minor/100)}</option>)}</select></label>
    <label>Payer name<input value={payer} onChange={e=>setPayer(e.target.value)} minLength={2} maxLength={120} required/></label>
    <label>Bank transaction reference<input value={reference} onChange={e=>setReference(e.target.value)} minLength={4} maxLength={120} required/></label>
    <label>Payment confirmation screenshot<input id="payment-screenshot" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setScreenshot(e.target.files?.[0]||null)} required/><small>JPG, PNG or WEBP · Maximum 5 MB. Upload the original confirmation image, not a forwarded or edited copy.</small></label>
    <label>Optional note<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={1000}/></label>
    <button className="inner-button" disabled={busy||!products.length||!screenshot}>{busy?"Uploading securely…":"Submit payment proof for review ↗"}</button>
    {message&&<p className="inner-note" role="status">{message}</p>}
    <p className="inner-note">Your screenshot is private and visible only to authorized administrators. Automated checks can flag duplicate or invalid files, but only actual bank reconciliation can confirm payment. Approval unlocks the purchased APK.</p>
   </form>}
   {!products.length&&<p className="inner-note">No paid products are currently available for purchase.</p>}
  </section>
  <div className="pay-contact"><Link href="/contact">Need an invoice or payment support? Contact the studio ↗</Link></div>
 </SiteFrame>;
}
