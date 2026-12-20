import { notFound } from "next/navigation";
import Link from "next/link";
import { focusAreas } from "@/content/focus-areas";
import { PageHeading } from "@/presentation/components/ui/page-heading";
import { CompanyPhoto } from "@/presentation/components/ui/company-photo";
import { ButtonLink } from "@/presentation/components/ui/button-link";
export function generateStaticParams() { return focusAreas.map(({slug}) => ({slug})); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; return {title:focusAreas.find(a=>a.slug===slug)?.title ?? "Focus area"}; }
export default async function FocusDetail({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; const a=focusAreas.find(a=>a.slug===slug); if(!a) notFound(); return <><PageHeading eyebrow="Our work" title={a.title.split(" & ")[0]} accent={`& ${a.title.split(" & ")[1]}.`} description={a.description} /><section className="container section editorial-grid"><aside><p className="eyebrow">Explore our work</p><nav className="side-nav" aria-label="Focus areas">{focusAreas.map(x=><Link aria-current={x.slug===slug?"page":undefined} key={x.slug} href={`/focus-areas/${x.slug}`}>{x.title}</Link>)}</nav></aside><div className="prose"><h2>{a.short}</h2><p className="lead">{a.body}</p><h3>{a.pointsHeading}</h3><ul className="feature-list">{a.points.map(p=><li key={p}>{p}</li>)}</ul>{a.slug === "advocacy" && <CompanyPhoto index={2}/>}<h3>Bring your perspective</h3><p>If this priority connects with your experience, institution or work, start a conversation with the cooperative.</p><ButtonLink href="/contact">Talk to UMCIHCS</ButtonLink></div></section></>; }
