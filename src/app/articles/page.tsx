import {Newsletter} from "@/presentation/components/newsletter";
import {Articles} from "@/presentation/components/articles";
export const metadata={title:"Articles & Insights"};
export default function Page(){return <section className="container section"><p className="eyebrow">UMCIHCS</p><h1>Articles &amp; Insights</h1><p>Perspectives and knowledge from the cooperative.</p><Articles/><Newsletter/></section>}
