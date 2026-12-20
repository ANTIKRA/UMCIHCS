import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { ApplicationCreateForm } from "@/presentation/components/portal/application-create-form";

export default async function NewApplicationPage() {
  if (!await authorizedPortalActor("members:create")) redirect("/portal/dashboard");
  return <ApplicationCreateForm />;
}
