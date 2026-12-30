import Image from "next/image";
import { redirect } from "next/navigation";
import { currentPortalActor } from "@/modules/identity/application/session";
import { PortalLoginForm } from "@/presentation/components/portal/login-form";

export const dynamic = "force-dynamic";
export default async function PortalLoginPage(){if(await currentPortalActor())redirect("/portal/dashboard");return <main className="portal-login admin-login"><section className="admin-login-visual" aria-label="UMCIHCS greenhouse"><div className="admin-login-visual-copy"><h1>Responsible growth.<br/>Shared prosperity.</h1><span>Building Uganda’s Medical Cannabis and Industrial Hemp together</span></div></section><section className="portal-login-panel admin-login-panel"><div><Image src="/images/umcihcs-logo-final.png" alt="UMCIHCS" width={88} height={88} className="admin-login-logo"/><h1>Administrator portal</h1><p>Signin to continue</p><PortalLoginForm/><small>Access is limited to authorised UMCIHCS administrators.</small></div></section></main>}
