import { EnquiryForm } from "@/presentation/components/forms/enquiry-form";
import { site } from "@/config/site";
import styles from "./contact.module.css";

export const metadata = { title: "Contact" };

const social = [
  { label: "X", url: site.social.x, path: "M3 3h5.5l4.6 6.1L18.5 3H21l-6.7 7.7L22 21h-5.5l-5.2-6.9L5.3 21H2.8l7.3-8.5L3 3Zm3.6 1.8 10.8 14.4h2L8.6 4.8z" },
  { label: "TikTok", url: site.social.tiktok, path: "M14 2h3c.4 3 2 5 5 5.5V11c-2 0-4-.8-5-2v7a6 6 0 1 1-6-6v3.5a2.5 2.5 0 1 0 2.5 2.5V2z" },
  { label: "Instagram", url: site.social.instagram, path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
];

export default function ContactPage() {
  return <><section className="container section editorial-grid form-layout"><div className={styles.details}><h1>Contact UMCIHCS</h1><p>Have a question about membership, research, or working with the cooperative? Call, email, or send us a message.</p><div className={styles.contacts}><p>Email · <a href="mailto:info@umcihcs.or.ug">info@umcihcs.or.ug</a></p><p>Phone · <a href="tel:+256775616709">+256 775 616709</a> / <a href="tel:+256752039673">+256 752 039673</a></p></div><div className={styles.social} aria-label="Social media">{social.map(item => item.url ? <a key={item.label} href={item.url} target="_blank" rel="noreferrer" aria-label={item.label}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.path}/></svg></a> : <span key={item.label} aria-label={`${item.label} link not yet available`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.path}/></svg></span>)}</div></div><EnquiryForm kind="contact"/></section><section className={`container ${styles.location}`} aria-labelledby="location-heading"><div className={styles.locationHead}><div><p className="eyebrow">Visit us</p><h2 id="location-heading">Find us in Kampala.</h2><p>Plot 19B, Nyonyi Gardens Road, Kololo</p></div><a href="https://maps.app.goo.gl/Hgf1cZrJmHnaU7p46?g_st=iw" target="_blank" rel="noreferrer">Open in Google Maps</a></div><iframe className={styles.map} title="Map showing 19 Nyonyi Gardens Road, Kampala" src="https://maps.google.com/maps?q=19%20Nyonyi%20Gardens%20Rd%2C%20Kampala&ftid=0x177dbb91a3d74aab%3A0x8c855d05ccf20593&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></section></>;
}
