import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { NewsEventsManager, type NewsEvent } from "@/presentation/components/portal/news-events-manager";
export const dynamic="force-dynamic";
export default async function Page(){if(!await authorizedPortalActor("resources:manage"))redirect("/portal/dashboard");const data=await backendGet<{items:NewsEvent[]}>("/api/portal/news-events");return <NewsEventsManager items={data.items}/>}
