"use client";
import Link from "next/link";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
function friendlyError(message:string){
 const m=message.toLowerCase();
 if(m.includes("user already registered"))return "An account already exists with this email. Try signing in instead.";
 if(m.includes("password"))return "Please choose a stronger password with at least 8 characters.";
 if(m.includes("rate limit"))return "Too many attempts. Please wait and try again.";
 return message;
}
export default function Signup(){
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");
 const [showPassword,setShowPassword]=useState(false);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   const supabase=createClient();
   const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()},emailRedirectTo:window.location.origin+"/auth/callback?next=/dashboard"}});
   if(error)throw error;
   setMessage(data.session?"Account created. Redirecting to your dashboard…":"Account created. Check your inbox to confirm your email before signing in.");
   if(data.session)window.location.assign("/dashboard");
  }catch(error){setMessage(friendlyError(error instanceof Error?error.message:"Unable to create account."));}
  finally{setBusy(false);}
 }
 return <main className="auth-screen auth-animated">
  <div className="auth-ambient" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
  <Link className="inner-brand auth-brand" href="/">AB<span>/</span>DEV STUDIO</Link>
  <section className="auth-card auth-card-enhanced">
   <div className="inner-eyebrow"><span className="auth-live-dot"/> CREATE YOUR ACCOUNT</div>
   <h1>Join the studio.</h1>
   <p>Create an account to access your client workspace and platform features.</p>
   <form onSubmit={submit}>
    <label>Full name<input autoComplete="name" required maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></label>
    <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label>Password<span className="auth-password-wrap"><input type={showPassword?"text":"password"} autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/><button type="button" className="auth-show-password" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></span></label>
    <p className="auth-hint">Use at least 8 characters. You may need to confirm your email before signing in.</p>
    <button className="inner-button auth-submit" disabled={busy}>{busy?"Creating account…":"Create account"} <span aria-hidden="true">→</span></button>
   </form>
   {message&&<p className="auth-message" role="status">{message}</p>}
   <p className="auth-small">Already registered? <Link href="/login">Sign in</Link></p>
   <p className="auth-small"><Link href="/">← Back to website</Link></p>
   <div className="auth-security-foot">YOUR ACCOUNT IS PROTECTED BY SUPABASE AUTH</div>
  </section>
 </main>;
}
