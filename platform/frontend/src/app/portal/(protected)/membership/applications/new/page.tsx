import Link from "next/link";
import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { ApplicationCreateForm } from "@/presentation/components/portal/application-create-form";

export default async function NewApplicationPage() {
  if (!await authorizedPortalActor("members:create")) redirect("/portal/dashboard");
  return <><header className="portal-page-head"><div><Link href="/portal/membership/applications">← Back to applications</Link><h1>New application</h1><span>Apply on behalf of an individual or business.</span></div></header><ApplicationCreateForm /></>;
}
