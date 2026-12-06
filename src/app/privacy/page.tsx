import { privacyPolicy } from "@/content/policies";
import { PolicyContent } from "@/presentation/components/policy-content";
import { PageHeading } from "@/presentation/components/ui/page-heading";
export const metadata = { title: "Privacy Policy" };
export default function PrivacyPage() { return <><PageHeading eyebrow="Privacy" title="Privacy" accent="Policy." description="How UMCIHCS collects, uses and protects personal data."/><section className="container section prose narrow"><PolicyContent blocks={privacyPolicy}/></section></>; }
