import Link from "next/link";
import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import type { InboundMessage } from "@/modules/membership/domain/models";
export const dynamic = "force-dynamic";
type Item = InboundMessage & {applicationId:string|null;reference:string|null};
export default async function CorrespondencePage(){
 if(!await authorizedPortalActor("members:create"))redirect("/portal/dashboard");
 const {items}=await backendGet<{items:Item[]}>("/api/portal/inbound-emails");
 return <div><header className="portal-page-head"><div><h1>Correspondence</h1><span>Received email. Sender identity is not verified.</span></div></header><section className="portal-panel" style={{padding:24}}>{items.map(item=><article key={item.id} style={{padding:"18px 0",borderBottom:"1px solid #e1e7e3"}}><strong>{item.sender}</strong><p>{item.subject || "No subject"} · {new Date(item.receivedAt).toLocaleString("en-UG")}</p>{item.applicationId?<Link href={`/portal/membership/applications/${item.applicationId}`}>Application {item.reference}</Link>:<p>Not linked to an application</p>}<p style={{whiteSpace:"pre-wrap"}}>{item.body}</p>{item.attachments.map(file=><p key={file.id}><a href={`/api/portal/inbound-emails/${item.id}/attachments/${file.id}`}>{file.name}</a></p>)}</article>)}{!items.length&&<p>No received correspondence yet.</p>}</section></div>;
}
