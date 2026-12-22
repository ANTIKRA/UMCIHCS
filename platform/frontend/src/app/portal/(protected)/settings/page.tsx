import type { Category } from "@/presentation/components/portal/category-manager";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { SettingsConsole } from "@/presentation/components/portal/settings-console";
export default async function SettingsPage(){const actor=await authorizedPortalActor("settings:view");if(!actor)redirect("/portal/dashboard");const settings=await backendGet<{applicationIntakeOpen:boolean;onlineApplicationsEnabled:boolean;adminApplicationsEnabled:boolean;applicationTrackingEnabled:boolean;maxSharesPerOrder:number;ordinaryMembershipFee:number;businessMembershipFee:number}>("/api/portal/business-settings");const categories=await backendGet<{items:Category[]}>("/api/portal/membership-categories");return <SettingsConsole initial={settings} categories={categories.items}/>}
