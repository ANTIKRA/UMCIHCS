import {redirect} from "next/navigation";
import {authorizedPortalActor} from "@/modules/identity/application/session";
import {backendGet} from "@/modules/shared/infrastructure/backend-client";
import {AuthorsManager} from "@/presentation/components/portal/authors-manager";
export const dynamic="force-dynamic";
export default async function Page(){if(!await authorizedPortalActor("resources:manage"))redirect("/portal/dashboard");const data=await backendGet<{items:{id:string;fullName:string;designation:string;organisation:string;email:string;bio:string;expertise:string[];active:boolean}[]}>("/api/portal/article-authors");return <AuthorsManager items={data.items}/>}
