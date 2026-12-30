import {redirect} from "next/navigation";
import {authorizedPortalActor} from "@/modules/identity/application/session";
import {backendGet} from "@/modules/shared/infrastructure/backend-client";
import {ArticlesManager} from "@/presentation/components/portal/articles-manager";
export const dynamic="force-dynamic";
export default async function Page(){const actor=await authorizedPortalActor("resources:manage");if(!actor)redirect("/portal/dashboard");const data=await backendGet<{items:{id:string;title:string;summary:string;body:string;published:boolean;category:string;featured:boolean;authorId:string|null}[]}>("/api/portal/articles");const authors=await backendGet<{items:{id:string;fullName:string;active:boolean}[]}>("/api/portal/article-authors");return <ArticlesManager items={data.items} authors={authors.items} actorId={actor.id}/>}
