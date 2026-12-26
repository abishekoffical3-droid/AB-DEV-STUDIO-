"use client";
import Link from "next/link";
import {Suspense,useState} from "react";
import {useSearchParams} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

function friendlyError(message:string){
 const m=message.toLowerCase();
 if(m.includes("invalid login credentials"))return "Email or password is incorrect. Please try again.";
 if(m.includes("email not confirmed"))return "Please confirm your email address using the link we sent you.";
 if(m.includes("too many requests"))return "Too many attempts. Please wait a moment and try again.";
 if(m.includes("provider is not enabled")||m.includes("unsupported provider"))return "Social sign-in is not configured yet. Use email and password for now.";
 return message;
}
function LoginInner(){
 const search=useSearchParams();
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [showPassword,setShowPassword]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState(search.get("error")==="auth_callback"?"Sign-in could not be completed. Please try again.":"");
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   const supabase=createClient();
   const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
   if(error)throw error;
   window.location.assign("/dashboard");
  }catch(error){
   setMessage(friendlyError(error instanceof Error?error.message:"Unable to sign in."));
  }finally{setBusy(false);}
 }
 return <main className="auth-screen auth-animated">
  <div className="auth-ambient" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
  <Link className="inner-brand auth-brand" href="/">AB<span>/</span>DEV STUDIO</Link>
  <section className="auth-card auth-card-enhanced">
   <div className="inner-eyebrow"><span className="auth-live-dot"/> SECURE MEMBER ACCESS</div>
   <h1>Welcome back.</h1>
   <p>Sign in to continue to your AB DEV STUDIO workspace.</p>
   <div className="auth-provider-note"><span>●</span> Secure email authentication</div>
   <div className="auth-divider">SIGN IN WITH YOUR ACCOUNT</div>
   <form onSubmit={submit}>
    <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label>Password<span className="auth-password-wrap"><input type={showPassword?"text":"password"} autoComplete="current-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" className="auth-show-password" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></span></label>
    <div className="auth-form-meta"><span>Use the password linked to your account.</span><Link href="/forgot-password">Forgot password?</Link></div>
    <button className="inner-button auth-submit" disabled={busy}>{busy?"Signing in…":"Sign in securely"} <span aria-hidden="true">→</span></button>
   </form>
   {message&&<p className="auth-message" role="alert">{message}</p>}
   <p className="auth-small">New to the studio? <Link href="/signup">Create an account</Link></p>
   <p className="auth-small"><Link href="/">← Back to website</Link></p>
   <div className="auth-security-foot">YOUR SESSION IS PROTECTED BY SUPABASE AUTH</div>
  </section>
 </main>;
}


export default function Login(){return <Suspense fallback={<main className="auth-screen"><p>Loading secure sign-in…</p></main>}><LoginInner/></Suspense>;}
