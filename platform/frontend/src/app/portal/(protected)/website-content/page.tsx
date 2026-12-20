import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { WebsiteContentEditor } from "@/presentation/components/portal/website-content-editor";
export const dynamic="force-dynamic";
export default async function WebsiteContentPage(){if(!await authorizedPortalActor("resources:manage"))redirect("/portal/dashboard");const {items}=await backendGet<{items:{page:string;field:string;draft:string;published:string|null}[]}>("/api/portal/website-content");return <div><header className="admin-page-heading"><div><h1>Website content</h1><p>Edit and publish public website text.</p></div></header><WebsiteContentEditor items={items}/></div>}
