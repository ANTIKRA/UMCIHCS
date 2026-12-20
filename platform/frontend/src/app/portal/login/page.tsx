import Image from "next/image";
import { redirect } from "next/navigation";
import { currentPortalActor } from "@/modules/identity/application/session";
import { PortalLoginForm } from "@/presentation/components/portal/login-form";

export const dynamic = "force-dynamic";
export default async function PortalLoginPage(){if(await currentPortalActor())redirect("/portal/dashboard");return <main className="portal-login admin-login"><section className="admin-login-visual" aria-label="UMCIHCS greenhouse"><div className="admin-login-visual-copy"><p>UGANDA · MEDICAL CANNABIS &amp; INDUSTRIAL HEMP</p><h1>Responsible growth.<br/>Shared prosperity.</h1><span>Working together to build a responsible and sustainable sector.</span></div></section><section className="portal-login-panel admin-login-panel"><div><Image src="/images/umcihcs-badge.jpg" alt="UMCIHCS" width={72} height={72} className="admin-login-logo"/><p className="portal-kicker">UMCIHCS ADMINISTRATION</p><h1>Administrator portal</h1><p>Sign in to manage the cooperative’s operations.</p><PortalLoginForm/><small>Access is limited to authorised UMCIHCS administrators.</small></div></section></main>}
