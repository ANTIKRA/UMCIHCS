import { PageHeading } from "@/presentation/components/ui/page-heading";
import { ResourceBrowser } from "@/presentation/components/resource-browser";
export const metadata={title:"Resources & insights"};
export default function ResourcesPage(){return <><PageHeading eyebrow="Resources & insights" title="Learn clearly." accent="Build responsibly." description="Our resource centre is designed to help members and stakeholders make informed decisions before they invest, apply, cultivate, prescribe or collaborate."/><section className="container section"><ResourceBrowser/></section></>}
