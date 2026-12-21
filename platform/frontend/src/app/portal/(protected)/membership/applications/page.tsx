import { ApplicationList } from "@/presentation/components/portal/application-list";
import { membershipRepository } from "@/modules/membership/infrastructure/repository-factory";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { hasPermission } from "@/modules/identity/application/permissions";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { redirect } from "next/navigation";

export const dynamic="force-dynamic";
export default async function ApplicationsPage({searchParams}:{searchParams:Promise<{status?:string}>}){
 const actor=await authorizedPortalActor("applications:view");if(!actor)redirect("/portal/login");
 const canCreateMember=hasPermission(actor,"members:create");
 const [items,drafts,availability,query]=await Promise.all([membershipRepository().listApplications(),canCreateMember?backendGet<{items:{id:string;name:string;category:string;email:string;phone:string;createdAt:string}[]}>("/api/portal/application-drafts").then(r=>r.items):[],canCreateMember?backendGet<{intakeOpen:boolean;adminEnabled:boolean}>("/api/portal/membership-application-availability"):null,searchParams]);
 return <ApplicationList items={items} drafts={drafts} canCreateMember={canCreateMember} adminApplicationsEnabled={!!availability?.intakeOpen&&!!availability?.adminEnabled} initialStatus={query.status}/>;
}
