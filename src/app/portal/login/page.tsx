import Image from "next/image";
import { redirect } from "next/navigation";
import { currentPortalActor } from "@/modules/identity/application/session";
import { PortalLoginForm } from "@/presentation/components/portal/login-form";

export default async function PortalLoginPage(){if(await currentPortalActor())redirect("/portal/dashboard");return <div className="portal-login"><section className="portal-login-brand"><div><Image src="/images/umcihcs-logo-final.png" alt="UMCIHCS" width={78} height={78}/><strong>UMCIHCS</strong><span>Administration</span></div><blockquote>Responsible growth.<br/>Shared prosperity.</blockquote><p>Uganda Medical Cannabis and Industrial Hemp Cooperative Society</p></section><section className="portal-login-panel"><div><p className="portal-kicker">UMCIHCS administration</p><h1>Administrator sign in.</h1><p>Sign in with your authorised administrator account to manage the cooperative’s operations.</p><PortalLoginForm/><small>Access is limited to authorised UMCIHCS administrators.</small></div></section></div>}
