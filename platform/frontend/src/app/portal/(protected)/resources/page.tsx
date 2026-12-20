import { redirect } from "next/navigation";
import { currentPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { ResourceManager } from "@/presentation/components/portal/resource-manager";
export const dynamic = "force-dynamic";
export default async function Page() { const actor = await currentPortalActor(); if (!actor || !(actor.roles??[actor.role]).some(role=>["super_admin","content_admin"].includes(role))) redirect("/portal/dashboard"); const data = await backendGet<{items: {id:string;title:string;category:string;description:string;filename:string;size:number;fileType:string;published:boolean}[]}>("/api/portal/resources"); return <ResourceManager items={data.items}/>; }
