import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {SiteFrame} from "@/components/site-frame";
export const metadata={title:"Downloads | AB DEV STUDIO",description:"Official software downloads, release notes and verified download statistics."};
export default async function Downloads(){
 const supabase=await createClient();
 const {data:products}=await supabase.from("products").select("id,name,slug,summary,is_paid,price_minor,currency,download_enabled,product_releases(id,version,channel,release_notes,download_url,checksum_sha256,released_at,published)").eq("is_public",true).order("created_at",{ascending:false});
 const visible=(products||[]).map((p:any)=>({...p,product_releases:(p.product_releases||[]).filter((r:any)=>r.published).sort((a:any,b:any)=>new Date(b.released_at||0).getTime()-new Date(a.released_at||0).getTime())}));
 const ids=visible.flatMap((p:any)=>p.product_releases.map((r:any)=>r.id));
 let counts:Record<string,number>={};
 if(ids.length){const {data}=await supabase.from("download_events").select("release_id").in("release_id",ids);for(const row of data||[])counts[row.release_id]=(counts[row.release_id]||0)+1;}
 return <SiteFrame eyebrow="OFFICIAL SOFTWARE LIBRARY" title="Downloads built for real work." description="Discover official AB DEV STUDIO apps and releases. Each release includes its version, channel and verified download activity. Sign in is required before downloading.">
 <div className="market-toolbar"><span>OFFICIAL RELEASES · {ids.length} PUBLISHED BUILDS</span><Link href="/dashboard">MY LIBRARY ↗</Link></div>
 <div className="market-grid">{visible.map((p:any)=><article className="market-card" key={p.id}><div className="market-card-top"><span>{p.is_paid?"PAID APP":"FREE DOWNLOAD"}</span><span>{p.download_enabled?"AVAILABLE":"COMING SOON"}</span></div><div className="market-app-mark">{p.name.slice(0,2).toUpperCase()}</div><h2>{p.name}</h2><p>{p.summary||"Official software from AB DEV STUDIO."}</p><div className="market-price">{p.is_paid?(p.price_minor!=null?new Intl.NumberFormat("en-NP",{style:"currency",currency:p.currency||"NPR"}).format(p.price_minor/100):"Price to be announced"):"Free"}</div>
 {p.product_releases.length?p.product_releases.map((r:any)=><div className="market-release" key={r.id}><div><b>Version {r.version}</b><small>{r.channel?.toUpperCase()} · {r.released_at?new Date(r.released_at).toLocaleDateString():"Release date pending"}</small></div><div className="market-download-count">↓ {counts[r.id]||0} downloads</div>{p.is_paid?<Link className="market-action" href="/payments">Purchase access ↗</Link>:p.download_enabled?<Link className="market-action" href={`/api/downloads/${r.id}`}>Download securely ↗</Link>:<span className="market-disabled">Download not enabled</span>}{r.checksum_sha256&&<small className="market-checksum">SHA-256: {r.checksum_sha256}</small>}</div>):<div className="market-empty">No public release yet. Follow this page for the official launch.</div>}
 </article>)}</div>
 <p className="inner-note">Download counts are unique signed-in accounts per release, not anonymous page views. Paid products remain locked until a verified checkout flow is approved and connected.</p>
 <div className="market-foot"><Link href="/collaborate">Become a collaborator ↗</Link><Link href="/reviews">Rate AB DEV STUDIO ↗</Link></div>
 </SiteFrame>;
}