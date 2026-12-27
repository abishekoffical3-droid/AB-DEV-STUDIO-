"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,LayoutDashboard} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
export function AccountNavLink({variant="home"}:{variant?:"home"|"inner"}) {
 const [ready,setReady]=useState(false);const [signedIn,setSignedIn]=useState(false);
 useEffect(()=>{const supabase=createClient();let alive=true;supabase.auth.getUser().then(({data})=>{if(alive){setSignedIn(Boolean(data.user));setReady(true);}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive){setSignedIn(Boolean(session?.user));setReady(true);}});return()=>{alive=false;subscription.unsubscribe();};},[]);
 if(!ready)return <span className={variant==="home"?"ref-login-placeholder":"inner-login-placeholder"} aria-hidden="true"/>;
 return <Link className={variant==="home"?"ref-login":"inner-login"} href={signedIn?"/dashboard":"/login"}>{signedIn?<>My account <LayoutDashboard size={15}/></>:<>Log in <ArrowUpRight size={15}/></>}</Link>;
}