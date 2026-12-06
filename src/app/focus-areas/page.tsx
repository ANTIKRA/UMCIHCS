import Link from "next/link";
import { focusAreas } from "@/content/focus-areas";
import { PageHeading } from "@/presentation/components/ui/page-heading";
import { Arrow } from "@/presentation/components/ui/arrow";
import { MembershipCta } from "@/presentation/components/ui/membership-cta";
export const metadata = { title: "Our focus areas" };
export default function FocusPage() { return <><PageHeading eyebrow="Our work" title="Building capability." accent="Connecting opportunity." description="We turn policy, science and industry experience into practical support for the people building Uganda’s medical cannabis and industrial hemp sector." /><section className="container section focus-list">{focusAreas.map(a => <article key={a.slug}><span className="focus-number">{a.number}</span><div><p className="eyebrow">{a.short}</p><h2>{a.title}</h2><p>{a.description}</p><p className="board-card-heading">{a.pointsHeading}</p><ul className="board-card-points">{a.points.map(point => <li key={point}>{point}</li>)}</ul></div><Link className="circle-link" href={`/focus-areas/${a.slug}`} aria-label={`Explore ${a.title}`}><Arrow diagonal /></Link></article>)}</section><MembershipCta /></>; }
