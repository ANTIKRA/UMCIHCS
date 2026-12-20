import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { AdministratorManager } from "@/presentation/components/portal/administrator-manager";
export const dynamic = "force-dynamic";
export default async function Page() { const actor=await authorizedPortalActor("users:manage"); if(!actor)redirect("/portal/dashboard"); const data=await backendGet<{items:{id:string;name:string;email:string;phone:string;role:string;roles:string[];active:boolean;createdAt:string;lastLogin:string|null}[]}>("/api/portal/administrators"); const pending=await backendGet<{items:{id:string;name:string;email:string;phone:string;roles:string[];expiresAt:string;createdAt:string}[]}>("/api/portal/administrators/invitations"); return <AdministratorManager items={data.items} invitations={pending.items} currentId={actor.id}/>; }
