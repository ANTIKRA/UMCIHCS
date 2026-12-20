import { notFound } from "next/navigation";
import styles from "./verification.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Member verification | UMCIHCS", robots: { index: false, follow: false } };

type Member = { name: string; memberNumber: string; category: string; status: string; memberSince: string };
export default async function MemberVerification({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const base = process.env.BACKEND_URL?.replace(/\/$/, "");
  if (!base) throw new Error("Member verification is unavailable.");
  const response = await fetch(`${base}/api/public/member-verification/${encodeURIComponent(id)}`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Member verification is unavailable.");
  const member: Member = await response.json();
  const active = member.status === "active";
  const category = member.category === "individual" ? "Ordinary Member" : "Business Member";
  return <main className={styles.page}><section className={styles.card}><p className={styles.brand}>UMCIHCS · MEMBER VERIFICATION</p><h1>{active ? "Verified Member" : "Membership status"}</h1><div className={styles.portrait}><img src={`/api/public/member-verification/${encodeURIComponent(id)}/photo`} alt={`Portrait of ${member.name}`} /></div><h2>{member.name}</h2><p className={styles.category}>{category}</p><dl><div><dt>Membership ID No.</dt><dd>{member.memberNumber}</dd></div><div><dt>Membership category</dt><dd>{category}</dd></div><div><dt>Membership status</dt><dd>{member.status}</dd></div><div><dt>Member since</dt><dd>{new Date(member.memberSince).toLocaleDateString("en-UG", { dateStyle: "long", timeZone: "Africa/Kampala" })}</dd></div></dl><p className={styles.verified}>Checked on {new Date().toLocaleString("en-UG", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Kampala" })} EAT</p><p>Information retrieved from the cooperative register.</p></section></main>;
}
