import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { OnlineApplicationCreateForm } from "@/presentation/components/portal/online-application-create-form";

export default async function NewApplicationPage() {
  if (!await authorizedPortalActor("members:create")) redirect("/portal/dashboard");
  const availability=await backendGet<{intakeOpen:boolean;adminEnabled:boolean}>("/api/portal/membership-application-availability");
  if(!availability.intakeOpen||!availability.adminEnabled)redirect("/portal/membership/applications");
  return <OnlineApplicationCreateForm />;
}
