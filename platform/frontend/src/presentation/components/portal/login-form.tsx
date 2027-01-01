"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function PortalLoginForm() {
  const router=useRouter();
  const [needsEmail,setNeedsEmail]=useState(false);
  const [needsCode,setNeedsCode]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [emailCode,setEmailCode]=useState("");
  const [code,setCode]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  async function authenticate(resend=false){
    setBusy(true);setError("");setNotice("");
    try{
      const response=await fetch("/api/portal/session",{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,rememberMe:false,code:resend?"":code,emailCode:resend?"":emailCode})});
      const data=await response.json();
      if(!response.ok){throw new Error(data.error??"Unable to sign in.");}
      if(data.emailOtpRequired){setNeedsEmail(true);setNeedsCode(Boolean(data.mfaRequired));if(resend)setEmailCode("");setNotice("Check your registered email for a six-digit verification code. If it does not arrive, check your spam or junk folder. A new code can be requested after 60 seconds.");return;}
      if(!data.actor)throw new Error("The authentication server returned an unexpected response.");
      setPassword("");router.replace("/portal/dashboard");router.refresh();
    }catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}finally{setBusy(false);}
  }
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();void authenticate();}
  function restart(){setNeedsEmail(false);setNeedsCode(false);setEmailCode("");setCode("");setPassword("");setNotice("");setError("");}
  return <form onSubmit={submit} className="portal-login-form">
    {!needsEmail?<><label>Email address<input name="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your registered email"/></label><label>Password<span className="admin-password-field"><input name="password" type={showPassword?"text":"password"} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?"Hide password":"Show password"}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{showPassword&&<path d="M4 4l16 16"/>}</svg></button></span></label></>:<><p>Verification for <strong>{email}</strong></p><label>Email verification code<input name="emailCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required autoFocus value={emailCode} onChange={e=>setEmailCode(e.target.value.replace(/\D/g,""))}/><small>Code expires after five minutes.</small></label>{needsCode&&<label>Authenticator or recovery code<input name="code" type="text" autoComplete="off" required value={code} onChange={e=>setCode(e.target.value)}/></label>}</>}
    {notice&&<p role="status">{notice}</p>}{error&&<p className="portal-form-error" role="alert">{error}</p>}
    {!needsEmail&&<a className="admin-forgot-password" href="/portal/reset-password">Forgot password?</a>}
    <button type="submit" disabled={busy}>{busy?"Verifying…":needsEmail?"Verify and sign in":"Sign in"}</button>
    {needsEmail&&<div className="portal-login-secondary"><button type="button" disabled={busy} onClick={()=>void authenticate(true)}>Resend code</button><button type="button" disabled={busy} onClick={restart}>Use another account</button></div>}
  </form>;
}
