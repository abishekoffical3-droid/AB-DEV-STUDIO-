"use client";
import {useEffect,useState} from "react";import Link from "next/link";
type User={id:string;email?:string;display_name?:string;created_at?:string;updated_at?:string};
export default function AdminUsers(){
 const [users,setUsers]=useState<User[]>([]);const [message,setMessage]=useState("Loading accounts…");
 useEffect(()=>{fetch("/api/admin/users").then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);setUsers(j.users||[]);setMessage("");}).catch(e=>setMessage(e instanceof Error?e.message:"Unable to load users."));},[]);
 return <main className="inner-site"><div className="inner-top"><Link className="inner-brand" href="/admin">AB<span>/</span>DEV STUDIO · ADMIN</Link><Link href="/admin">Back to control centre</Link></div><section className="inner-site main"><header className="inner-hero"><div className="inner-eyebrow">ADMIN / USERS</div><h1>Account directory.</h1><p>Review registered profiles. Destructive account deletion is not exposed in this control panel.</p></header>{message&&<p className="inner-note">{message}</p>}<div className="inner-list">{users.map(u=><article key={u.id} className="inner-card"><h2>{u.display_name||u.email||"Member account"}</h2><p className="inner-note">{u.email||"Email unavailable"} · Joined: {u.created_at?new Date(u.created_at).toLocaleDateString():"—"}</p><small className="inner-index">PROFILE ID: {u.id}</small></article>)}</div></section></main>
}
