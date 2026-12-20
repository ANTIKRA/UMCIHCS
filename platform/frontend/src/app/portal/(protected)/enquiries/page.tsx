import { redirect } from "next/navigation";
import { currentPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { Inquiries } from "@/presentation/components/portal/inquiries";
export const dynamic="force-dynamic";
type Enquiry={id:string;name:string;email:string;organisation:string;message:string;received_at:string;status:string};
export default async function Page(){const actor=await currentPortalActor();if(!actor||!(actor.roles??[actor.role]).some(role=>["super_admin","membership_admin"].includes(role)))redirect("/portal/dashboard");const {items}=await backendGet<{items:Enquiry[]}>("/api/portal/enquiries");return <Inquiries items={items}/>;}
