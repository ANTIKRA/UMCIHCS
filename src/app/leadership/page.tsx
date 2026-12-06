import Image from "next/image";
import { ImagePlaceholder } from "@/presentation/components/ui/image-placeholder";
import { ButtonLink } from "@/presentation/components/ui/button-link";
import { CompanyPhoto } from "@/presentation/components/ui/company-photo";
import styles from "./leadership.module.css";

export const metadata = { title: "Leadership & people" };

const leaders = [
  { name: "Hon. Justine Kasule Lumumba", role: "Chairperson", photo: "kasule.jpeg" },
  { name: "Ms. Lisa Blick", role: "Vice Chairperson", photo: "lisa.jpeg" },
  { name: "Mr. Kategere Wilber Moses", role: "Secretary", photo: null },
  { name: "Mr. Allan Joel Obalim", role: "Treasurer", photo: "obalim.jpeg" },
  { name: "Mr. Rodney William Nsubuga", role: "Publicity Coordinator", photo: "rodney-fixed.jpeg" },
  { name: "Mr. Archibald Kakuranga Agaba", role: "National Coordinator", photo: "agaba.jpeg" },
  { name: "Mr. Bobby Ogwal", role: "Northern Region Coordinator", photo: "bobby.jpeg" },
  { name: "Mr. David Idoru", role: "Eastern Region Coordinator", photo: null },
  { name: "Mr. Tendo Wasula", role: "Southern Region Coordinator", photo: "tendo.jpeg" },
  { name: "Mr. Bedads Kananura", role: "Western Region Coordinator", photo: "bedads.jpeg" },
];

export default function LeadershipPage() {
  return <><section className="container section"><div className="section-heading"><div><p className="eyebrow">Our leadership</p><h1 className={styles.heading}>Meet the people <em>guiding our cooperative.</em></h1></div></div><div className={`people-grid ${styles.people}`}>{leaders.map(person => <article key={person.name}><div className={styles.portrait}>{person.photo ? <Image src={`/images/leadership/${person.photo}`} alt={person.name} fill sizes="(max-width: 760px) 50vw, 250px" /> : <ImagePlaceholder portrait label="Portrait" />}</div><div className="person-caption"><h3>{person.name}</h3><p>{person.role}</p></div></article>)}</div></section><section className="quiet-band"><div className="container editorial-grid"><div><p className="eyebrow">A partnership approach</p><h2>Leadership listens.<br /><em>Members help shape direction.</em></h2><p className="section-description">The cooperative’s strength will come from clear governance, practical expertise and participation across its member community.</p><ButtonLink href="/contact">Connect with UMCIHCS</ButtonLink></div><CompanyPhoto index={2} /></div></section></>;
}
