"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

type Product={id:string;name:string;slug:string};
type Release={id:string;product_id:string;version:string;channel:string;release_notes:string;download_url?:string|null;storage_path?:string|null;file_name?:string|null;file_size_bytes?:number|null;checksum_sha256?:string|null;published:boolean;released_at?:string|null};
const MAX_APK_BYTES=100*1024*1024;
const BUCKET="control-hub-releases";
const sha256=async(file:File)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await file.arrayBuffer()))).map(x=>x.toString(16).padStart(2,"0")).join("");

export default function AdminReleases(){
 const [products,setProducts]=useState<Product[]>([]);
 const [releases,setReleases]=useState<Release[]>([]);
 const [product,setProduct]=useState("");
 const [version,setVersion]=useState("1.0.0");
 const [channel,setChannel]=useState("stable");
 const [notes,setNotes]=useState("");
 const [file,setFile]=useState<File|null>(null);
 const [published,setPublished]=useState(false);
 const [message,setMessage]=useState("Loading releases…");
 const [busy,setBusy]=useState("");
 const supabase=createClient();

 async function load(){
  try{
   const r=await fetch("/api/admin/releases",{cache:"no-store"});
   const j=await r.json();
   if(!r.ok)throw new Error(j.error);
   setProducts(j.products||[]);setReleases(j.releases||[]);
   if(j.products?.[0])setProduct((old:string)=>old||j.products[0].id);
   setMessage("");
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to load releases.");}
 }
 useEffect(()=>{void load();},[]);

 async function submit(e:React.FormEvent){
  e.preventDefault();
  if(!file){setMessage("Select the APK file before uploading.");return;}
  if(!file.name.toLowerCase().endsWith(".apk")||file.size<1||file.size>MAX_APK_BYTES){setMessage("Only APK files up to 100 MB are accepted.");return;}
  setBusy("new");setMessage("");
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const storagePath=product+"/"+crypto.randomUUID()+"-"+safeName;
  try{
   const checksum=await sha256(file);
   const {error:uploadError}=await supabase.storage.from(BUCKET).upload(storagePath,file,{cacheControl:"3600",upsert:false,contentType:"application/vnd.android.package-archive"});
   if(uploadError)throw uploadError;
   try{
    const r=await fetch("/api/admin/releases",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({product_id:product,version,channel,release_notes:notes,storage_path:storagePath,file_name:safeName,file_size_bytes:file.size,checksum_sha256:checksum,published})});
    const j=await r.json();if(!r.ok)throw new Error(j.error||"Unable to save release record.");
    setReleases(old=>[j.release,...old]);setMessage("APK uploaded and saved. Review it, then publish when ready.");
    setNotes("");setFile(null);setVersion("1.0.0");setPublished(false);
    const input=document.getElementById("release-apk") as HTMLInputElement|null;if(input)input.value="";
   }catch(err){await supabase.storage.from(BUCKET).remove([storagePath]);throw err;}
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to upload APK.");}
  finally{setBusy("");}
 }
 function change(id:string,key:string,value:any){setReleases(old=>old.map(x=>x.id===id?{...x,[key]:value}:x));}
 async function save(x:Release){
  setBusy(x.id);try{
   const r=await fetch("/api/admin/releases",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify(x)});
   const j=await r.json();if(!r.ok)throw new Error(j.error);
   await load();setMessage("Release updated.");
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to update release.");}
  finally{setBusy("");}
 }
 async function unpublish(id:string){
  setBusy(id);try{
   const r=await fetch("/api/admin/releases?id="+encodeURIComponent(id),{method:"DELETE"});
   const j=await r.json();if(!r.ok)throw new Error(j.error);
   await load();setMessage("Release unpublished. The private APK file and historical download records are preserved.");
  }catch(e){setMessage(e instanceof Error?e.message:"Unable to unpublish release.");}
  finally{setBusy("");}
 }
 return <main className="inner-site">
  <div className="inner-top"><Link className="inner-brand" href="/admin">AB<span>/</span> DEV STUDIO · ADMIN</Link><Link href="/admin">Back to control centre</Link></div>
  <section className="inner-site main">
   <header className="inner-hero"><div className="inner-eyebrow">ADMIN / APP STUDIO</div><h1>APK release studio.</h1><p>Upload an APK into private storage, calculate its SHA-256 checksum, review the release, and publish it to the public Downloads library.</p></header>
   {message&&<p className="inner-note" role="status">{message}</p>}
   <form className="inner-form" onSubmit={submit}>
    <h2>Upload an app release</h2>
    <label>Product<select value={product} onChange={e=>setProduct(e.target.value)} required><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Version<input value={version} onChange={e=>setVersion(e.target.value)} required placeholder="1.0.0"/></label>
    <label>Channel<select value={channel} onChange={e=>setChannel(e.target.value)}><option value="stable">Stable</option><option value="beta">Beta</option><option value="alpha">Alpha</option></select></label>
    <label>Release notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={5} maxLength={12000}/></label>
    <label>APK file · maximum 100 MB<input id="release-apk" type="file" accept=".apk,application/vnd.android.package-archive" onChange={e=>setFile(e.target.files?.[0]||null)} required/></label>
    {file&&<p className="inner-note">{file.name} · {(file.size/1024/1024).toFixed(2)} MB · SHA-256 will be calculated before upload.</p>}
    <label><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Publish immediately after upload (only after reviewing the APK)</label>
    <button className="inner-button" disabled={busy==="new"||!products.length||!file}>{busy==="new"?"Uploading APK…":"Upload APK release"}</button>
   </form>
   <div className="inner-list">{releases.map(x=><article className="inner-card" key={x.id}>
    <small className="inner-index">{x.channel} · {x.published?"PUBLISHED":"UNPUBLISHED"}</small>
    <h2>{products.find(p=>p.id===x.product_id)?.name||"Product"} — {x.version}</h2>
    <p>{x.file_name||x.download_url||"No file attached"}{x.file_size_bytes?" · "+(x.file_size_bytes/1024/1024).toFixed(2)+" MB":""}</p>
    <label>Version<input value={x.version} onChange={e=>change(x.id,"version",e.target.value)}/></label>
    <label>Channel<select value={x.channel} onChange={e=>change(x.id,"channel",e.target.value)}><option value="stable">Stable</option><option value="beta">Beta</option><option value="alpha">Alpha</option></select></label>
    <label>Release notes<textarea value={x.release_notes||""} onChange={e=>change(x.id,"release_notes",e.target.value)}/></label>
    {x.checksum_sha256&&<p className="inner-note">SHA-256: {x.checksum_sha256}</p>}
    <label className="market-admin-toggle"><input type="checkbox" checked={x.published} onChange={e=>change(x.id,"published",e.target.checked)}/> Published</label>
    <button className="inner-button" disabled={busy===x.id} onClick={()=>save(x)}>{busy===x.id?"Saving…":"Save release changes"}</button>
    <button className="market-reject" disabled={busy===x.id||!x.published} onClick={()=>unpublish(x.id)}>Unpublish release</button>
   </article>)}</div>
  </section>
 </main>;
}
