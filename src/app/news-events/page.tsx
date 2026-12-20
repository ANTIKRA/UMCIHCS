import { NewsEvents } from "@/presentation/components/news-events";
export const metadata={title:"News & Events"};
export default function Page(){return <section className="container section"><p className="eyebrow">UMCIHCS</p><h1>News &amp; Events</h1><p>Updates and upcoming events from the cooperative.</p><NewsEvents/></section>}
