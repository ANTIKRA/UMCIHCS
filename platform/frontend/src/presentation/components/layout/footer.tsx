"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/config/site";
import { Brand } from "./brand";
import { Arrow } from "../ui/arrow";
const socialIcons = [
  { key: "facebook", label: "Facebook", path: "M14 21v-8h3l.5-4H14V7c0-1 .3-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v8z" },
  { key: "instagram", label: "Instagram", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
  { key: "linkedin", label: "LinkedIn", path: "M3 8h4v13H3zM5 2a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 5 2Zm5 6h4v2c1-2 3-2.5 4.5-2.5 3 0 4.5 2 4.5 5V21h-4v-7c0-2-.6-3-2-3-2 0-3 1.4-3 3v7h-4z" },
  { key: "youtube", label: "YouTube", path: "M22 7c-.3-2-1.4-3-3-3.2C16 3.4 8 3.4 5 3.8 3.4 4 2.3 5 2 7a34 34 0 0 0 0 10c.3 2 1.4 3 3 3.2 3 .4 11 .4 14 0 1.6-.2 2.7-1.2 3-3.2a34 34 0 0 0 0-10ZM10 8l6 4-6 4z" },
  { key: "x", label: "X", path: "M3 3h5.5l4.6 6.1L18.5 3H21l-6.7 7.7L22 21h-5.5l-5.2-6.9L5.3 21H2.8l7.3-8.5L3 3Zm3.6 1.8 10.8 14.4h2L8.6 4.8z" },
  { key: "tiktok", label: "TikTok", path: "M14 2h3c.4 3 2 5 5 5.5V11c-2 0-4-.8-5-2v7a6 6 0 1 1-6-6v3.5a2.5 2.5 0 1 0 2.5 2.5V2z" },
] as const;
export function Footer() {
  const path = usePathname();
  if (path.startsWith("/portal") || path.startsWith("/member-verification/")) return null;
  return <footer className="site-footer"><div className="container">
    <div className="footer-top"><div className="footer-brand"><Brand light /><p>Building the foundations for a responsible, inclusive and sustainable Ugandan industry.</p><span className="motto">{site.motto}</span></div>
      <div><h2>The cooperative</h2><Link href="/about">About UMCIHCS</Link><Link href="/leadership">Leadership &amp; people</Link><Link href="/focus-areas">Our work</Link><Link href="/gallery">In pictures</Link></div>
      <div><h2>Get involved</h2><Link href="/membership">Membership</Link><Link href="/membership">Apply to join</Link><Link href="/resources">Resources</Link><Link href="/articles">Articles &amp; Insights</Link><Link href="/contact">Partnership enquiries</Link></div>
      <div className="footer-contact"><h2>Let’s connect</h2><a href={`mailto:${site.email}`}>{site.email}<Arrow diagonal /></a><div className="footer-socials" aria-label="Social media">{socialIcons.filter(item => site.social[item.key]).map(item => <a key={item.key} href={site.social[item.key]} target="_blank" rel="noopener noreferrer" aria-label={`UMCIHCS on ${item.label}`} title={item.label}><svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={item.path}/></svg></a>)}</div><p>Plot 19B, Nyonyi Gardens Road, Kololo</p><Link className="footer-contact-link" href="/contact">Contact the cooperative <Arrow /></Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} UMCIHCS</span><span>Research. Innovation. Advocacy. Member empowerment.</span><Link href="/privacy">Privacy notice</Link><Link href="/terms-and-conditions">Terms and Conditions</Link></div>
  </div></footer>;
}
