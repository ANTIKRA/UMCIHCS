import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { SettingsConsole } from "@/presentation/components/portal/settings-console";
export default async function SettingsPage(){const actor=await authorizedPortalActor("settings:view");if(!actor)redirect("/portal/dashboard");const settings=await backendGet<{applicationIntakeOpen:boolean;onlineApplicationsEnabled:boolean;adminApplicationsEnabled:boolean;applicationTrackingEnabled:boolean;maxSharesPerOrder:number;ordinaryMembershipFee:number;businessMembershipFee:number}>("/api/portal/business-settings");return <SettingsConsole initial={settings}/>}
