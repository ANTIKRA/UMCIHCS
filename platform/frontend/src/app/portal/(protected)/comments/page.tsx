import {redirect} from "next/navigation";
import {authorizedPortalActor} from "@/modules/identity/application/session";
import {backendGet} from "@/modules/shared/infrastructure/backend-client";
import {CommentModeration} from "@/presentation/components/portal/comment-moderation";
export const dynamic="force-dynamic";
export default async function Page(){if(!await authorizedPortalActor("resources:manage"))redirect("/portal/dashboard");const data=await backendGet<{items:{id:string;author:string;body:string;contentType:string}[]}>("/api/portal/comments");return <CommentModeration items={data.items}/>}
