"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
type Payment={id:string;payer_name:string;transaction_reference:string;note:string;status:string;created_at:string;screenshot_url:string|null;product_orders:any};
export default function AdminPayments(){
 const [items,setItems]=useState<Payment[]>([]);
 const [message,setMessage]=useState("Loading payment submissions…");
 const [busy,setBusy]=useState("");
 async function load(){
  try{const r=await fetch("/api/admin/payments");const j=await r.json();if(!r.ok)throw new Error(j.error);setItems(j.payments||[]);setMessage("");}
  catch(e){setMessage(e instanceof Error?e.message:"Unable to load payments.");}
 }
 useEffect(()=>{load();},[]);
 async function review(id:string,approve:boolean){
  setBusy(id);setMessage("");
  try{const r=await fetch("/api/admin/payments",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id,approve})});const j=await r.json();if(!r.ok)throw new Error(j.error);await load();setMessage(approve?"Approved. The verified product entitlement is now active.":"Payment submission rejected.");}
  catch(e){setMessage(e instanceof Error?e.message:"Unable to review payment.");}
  finally{setBusy("");}
 }
 return <main className="inner-site"><div className="inner-top"><Link className="inner-brand" href="/admin">AB<span>/</span> DEV STUDIO · ADMIN</Link><Link href="/admin">Back to control centre</Link></div>
  <section className="inner-site main"><header className="inner-hero"><div className="inner-eyebrow">ADMIN / PAYMENTS</div><h1>QR payment verification.</h1><p>Inspect the private proof image, compare its details with the bank statement or transaction history, and approve only after the actual credit is confirmed. A screenshot or AI/OCR result alone is never proof of payment.</p></header>
   {message&&<p className="inner-note" role="status">{message}</p>}
   <div className="inner-list">{items.map(x=>{const order=x.product_orders;const product=order?.products;return <article className="inner-card" key={x.id}>
    <small className="inner-index">{x.status.toUpperCase()} · {new Date(x.created_at).toLocaleString()}</small><h2>{product?.name||"Paid product"}</h2>
    <p><b>Payer:</b> {x.payer_name}</p><p><b>Transaction reference:</b> <code>{x.transaction_reference}</code></p>
    <p><b>Invoice amount:</b> {new Intl.NumberFormat("en-NP",{style:"currency",currency:order?.currency||"NPR"}).format((order?.amount_minor||0)/100)}</p>
    {x.note&&<p><b>Customer note:</b> {x.note}</p>}
    {x.screenshot_url?<div className="inner-proof"><p><b>Private payment screenshot</b> · temporary admin-only link</p><a href={x.screenshot_url} target="_blank" rel="noreferrer">Open original payment proof ↗</a><p><img src={x.screenshot_url} alt="Customer-submitted payment confirmation" style={{display:"block",width:"100%",maxWidth:520,height:"auto",marginTop:12,borderRadius:12,border:"1px solid var(--line, #333)"}}/></p></div>:<p className="inner-note">No screenshot attached. Do not approve this submission.</p>}
    {x.status==="pending"&&<div className="market-admin-actions"><button className="inner-button" disabled={busy===x.id||!x.screenshot_url} onClick={()=>review(x.id,true)}>Confirm bank credit & approve</button><button className="market-reject" disabled={busy===x.id} onClick={()=>review(x.id,false)}>Reject</button></div>}
   </article>;})}</div>
   {!items.length&&!message&&<p className="market-empty">No payment submissions have been received.</p>}
  </section>
 </main>;
}
