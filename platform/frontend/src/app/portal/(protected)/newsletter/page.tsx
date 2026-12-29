import {redirect} from "next/navigation";
import {authorizedPortalActor} from "@/modules/identity/application/session";
import {backendGet} from "@/modules/shared/infrastructure/backend-client";
import {NewsletterManager} from "@/presentation/components/portal/newsletter-manager";
export const dynamic="force-dynamic";
export default async function Page(){if(!await authorizedPortalActor("resources:manage"))redirect("/portal/dashboard");const data=await backendGet<{subscriberCount:number;items:{id:string;subject:string;createdAt:string}[]}>("/api/portal/newsletter");return <NewsletterManager {...data}/>}
