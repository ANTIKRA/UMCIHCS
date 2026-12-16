"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/modules/identity/infrastructure/auth-client";

export function PortalLoginForm() {
  const router=useRouter();const[needsEmail,setNeedsEmail]=useState(false);const[needsCode,setNeedsCode]=useState(false);const[busy,setBusy]=useState(false);const[error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError("");const data=new FormData(event.currentTarget);const result=await authClient.signIn.email({email:String(data.get("email")),password:String(data.get("password")),rememberMe:Boolean(data.get("remember")),code:String(data.get("code")??""),emailCode:String(data.get("emailCode")??"")});if(result.error){setError(result.error.message);setBusy(false);return;}if(result.data?.emailOtpRequired){setNeedsEmail(true);setNeedsCode(Boolean(result.data.mfaRequired));setBusy(false);return;}router.replace("/portal/dashboard");router.refresh();}
  return <form onSubmit={submit} className="portal-login-form"><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="name@umcihcs.org"/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label>{needsEmail&&<label>Email verification code<input name="emailCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required/><small>Check your registered email. Code expires in 5 minutes.</small></label>}{needsCode&&<label>Authenticator or recovery code<input name="code" type="text" autoComplete="one-time-code" required autoFocus/></label>}{needsEmail&&<button type="button" onClick={()=>window.location.reload()}>Restart sign-in / request another code</button>}{error&&<p className="portal-form-error" role="alert">{error}</p>}<button type="submit" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form>;
}
