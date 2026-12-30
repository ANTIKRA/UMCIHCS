import { notFound } from "next/navigation";
import { VerificationPortrait } from "./portrait";
import styles from "./verification.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Member verification | UMCIHCS", robots: { index: false, follow: false } };

type Member = { name: string; memberNumber: string; category: string; categoryName?:string|null; status: string; memberSince: string };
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
  const category = member.categoryName || (member.category === "individual" ? "Ordinary member" : "Business member");
  const memberSince = new Date(member.memberSince).toLocaleDateString("en-UG", { dateStyle: "long", timeZone: "Africa/Kampala" });
  const checked = new Date().toLocaleString("en-UG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Kampala" });

  return <div className={styles.page}>
    <header className={styles.header}>
      <div className={styles.brand}><img src="/images/umcihcs-logo-final.png" width="44" height="44" alt=""/><div><strong>UMCIHCS</strong><span>Member verification</span></div></div>
      <span className={styles.registry}>Official register</span>
    </header>
    <div className={styles.main}>
      <section className={styles.card} aria-labelledby="verification-title">
        <div className={styles.cardHead}>
          <span className={`${styles.statusIcon} ${active ? styles.statusIconActive : styles.statusIconInactive}`} aria-hidden="true">{active ? <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4.5 4.5L19 7"/></svg> : <svg viewBox="0 0 24 24" fill="none"><path d="M12 7v6m0 4h.01"/><circle cx="12" cy="12" r="9"/></svg>}</span>
          <div><h1 id="verification-title">{active ? "Verified member" : "Membership status"}</h1><p>{active ? "This membership is active in the cooperative register." : "This membership is not currently active."}</p></div>
        </div>
        <div className={styles.identity}>
          <VerificationPortrait id={id} name={member.name}/>
          <div className={styles.person}><span>Member</span><h2>{member.name}</h2><p>{category}</p></div>
        </div>
        <div className={styles.details}>
          <h3>Membership details</h3>
          <dl>
            <div><dt>Membership ID</dt><dd className={styles.memberId}>{member.memberNumber}</dd></div>
            <div><dt>Category</dt><dd>{category}</dd></div>
            <div><dt>Status</dt><dd><span className={`${styles.badge} ${active ? styles.badgeActive : styles.badgeInactive}`}><span aria-hidden="true"/>{member.status}</span></dd></div>
            <div><dt>Member since</dt><dd>{memberSince}</dd></div>
          </dl>
        </div>
        <div className={styles.checked}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><div><strong>Register checked</strong><span>{checked} EAT</span></div></div>
      </section>
      <p className={styles.note}>Information retrieved from the official UMCIHCS cooperative register.</p>
    </div>
  </div>;
}
