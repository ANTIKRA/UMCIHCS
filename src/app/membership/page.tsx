import Link from "next/link";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Arrow } from "@/presentation/components/ui/arrow";
import Image from "next/image";
import { IntroActions } from "./intro-actions";
import styles from "./membership.module.css";

export const metadata = { title: "Membership" };

const benefits = [
  ["Networking & Partnerships", "Connect with industry stakeholders, professionals and potential partners.", "networking-partnerships.jpeg", "umcihcs-event-conversation.jpeg"],
  ["Research & Innovation", "Explore research, product development and institutional collaboration opportunities.", "research-innovation.jpeg", ""],
  ["Training & Capacity Building", "Access training, technical guidance and knowledge resources on the sector.", "training-capacity-building.jpeg", ""],
  ["Regulatory Support", "Access regulatory information, updates and collective representation on sector issues.", "regulatory-support.jpeg", ""],
  ["Market Access", "Explore market opportunities and collective purchasing arrangements.", "market-access.jpeg", ""],
  ["Cooperative Programmes", "Participate in eligible cooperative projects, initiatives and value chain development.", "cooperative-programmes.jpeg", ""]
];
const categories = [
  {title:"Ordinary Member", description:"Individuals aged 18 years and above, of good character, aligned with the cooperative’s mission and without a current cannabis or hemp licence.", items:["Prospective industry participants", "Researchers and academics", "Professionals and entrepreneurs", "Individuals awaiting licensing"]},
  {title:"Business Member", description:"Individuals or registered sole proprietorships holding a valid relevant regulatory licence or permit.", items:["Licensed cultivators", "Licensed processors and manufacturers", "Licensed exporters and traders", "Other eligible holders of valid relevant licences or permits"]}
];
const requirements = [
  {title:"General requirements", items:["Completed and signed membership application form", "Copy of National ID or Passport.", "Recent passport photograph.", "Copies of National ID or Passport of two attesting witnesses, where applicable.", "Short mission alignment statement."]},
  {title:"Additional requirements for business applicants, where applicable", items:["Valid regulatory licence or permit.", "Certificate of Incorporation.", "URA TIN documentation.", "Certified board resolution authorizing the representative."]}
];
const notices = ["Submission of an application or payment of membership fees does not automatically confer membership.", "Membership is subject to Executive Committee vetting.", "Membership does not constitute a regulatory licence or authorization to undertake regulated cannabis or hemp activities.", "Membership benefits are facilitated opportunities, subject to eligibility and availability, and d not guarantee outcomes."];
const formFile = "membership-application-form.pdf";
function available(path:string){return existsSync(join(process.cwd(),"public",path));}
function DocumentLink({file, children, className}:{file:string;children:React.ReactNode;className?:string}){
  const path = `documents/${file}`;
  return available(path) ? <a className={className} href={`/${path}`} download>{children}</a> : <span className={className} aria-disabled="true" title="Document not yet available">{children}<small className={styles.unavailable}>Not yet available</small></span>;
}
function DownloadIcon(){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function Actions(){return <div className={styles.actions}><DocumentLink file={formFile} className={styles.download}>Download Application Form <DownloadIcon/></DocumentLink><Link className={styles.primary} href="/membership/apply">Submit Application <Arrow diagonal/></Link><Link href="/membership/track">Track Application</Link></div>}
function Checklist({items}:{items:string[]}){return <ul className={styles.checklist}>{items.map(item=><li key={item}><span aria-hidden="true"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="m3 8 3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>{item}</li>)}</ul>}
function CategoryIcon({business}:{business:boolean}){return <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{business?<><rect x="5" y="12" width="30" height="22" rx="3"/><path d="M14 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 22h30m-18 0v4h6v-4"/></>:<><circle cx="20" cy="12" r="7"/><path d="M7 34v-3a13 13 0 0 1 26 0v3Z"/></>}</svg>}
export default function MembershipPage(){return <div className={styles.page}>
  <section className={styles.hero}><div className="container"><p className={styles.kicker}>Membership</p><h1>Membership</h1><p className={styles.intro}>Join the Uganda Medical Cannabis and Industrial Hemp Co-operative Society Limited and become part of a network committed to research, innovation and responsible development of the medical cannabis and industrial hemp sector.</p><IntroActions hasForm={available(`documents/${formFile}`)}/></div></section>
  <section className={`container ${styles.section}`} aria-labelledby="benefits"><p className={styles.kicker}>Membership</p><h2 id="benefits">Before you apply, <em>what to expect</em></h2><p className={styles.lead}>Becoming a member gives you access to opportunities, information and support to grow and participate in Uganda’s medical cannabis and industrial hemp sector.</p><div className={styles.benefits}>{benefits.map(([title,description,file,fallback],i)=>{const path=`images/membership/${file}`;const src=available(path)?`/${path}`:fallback?`/images/${fallback}`:null;return <article className={styles.benefit} key={title}><div className={styles.photo}>{src?<Image src={src} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 33vw"/>:<div className={styles.placeholder} aria-hidden="true"><span>0{i+1}</span><svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="3" y="3" width="30" height="30" rx="2"/><circle cx="12" cy="12" r="3"/><path d="m3 29 10-10 6 6 7-12 7 10"/></svg></div>}</div><div className={styles.benefitBody}><h3>{title}</h3><p>{description}</p></div></article>})}</div></section>
  <section className={styles.categoryBand} aria-labelledby="categories"><div className={`container ${styles.section}`}><h2 id="categories">Membership Categories</h2><div className={styles.categories}>{categories.map((category,i)=><article className={`${styles.category} ${i===1?styles.business:""}`} key={category.title}><div className={styles.categoryHead}><div className={styles.categoryIcon}><CategoryIcon business={i===1}/></div><div><h3>{category.title}</h3><p>{category.description}</p></div></div><div className={styles.categoryBody}><h4>Who is this category for?</h4><Checklist items={category.items}/></div></article>)}</div><div className={styles.clarification}><strong>Not sure which category applies to you?</strong><Link href="/contact">Contact the cooperative for clarification <Arrow diagonal/></Link></div></div></section>
  <section className={`container ${styles.section}`} aria-labelledby="requirements"><h2 id="requirements">Application Requirements</h2><div className={styles.requirements}>{requirements.map((group,i)=><article key={group.title}><span className={styles.number}>0{i+1}</span><h3>{group.title}</h3><Checklist items={group.items}/></article>)}</div></section>
  <section className={styles.processBand} aria-labelledby="process"><div className={`container ${styles.section} ${styles.process}`}><h2 id="process">How to Apply</h2><ol className={styles.steps}><li><DocumentLink file={formFile}>Download the membership application form</DocumentLink></li><li>Complete and sign the application form.</li><li>Prepare the required supporting documents.</li><li>Submit your application online or hand deliver to Plot 19B, Nonyi Gardens, Kololo and make payment.</li><li>Await application review and membership confirmation.</li></ol></div></section>
  <section className={`container ${styles.section}`}><div className={styles.ready}><div><h2>Ready to Apply?</h2><p>Download and complete the application form before proceeding with your submission.</p></div><Actions/></div></section>
  <section className={`container ${styles.information}`} aria-labelledby="information"><h2 id="information">Important Information</h2><ul>{notices.map(notice=><li key={notice}>{notice}</li>)}</ul><div className={styles.policies}><DocumentLink file="registered-by-laws.pdf">Registered By-laws</DocumentLink><Link href="/privacy">Privacy Policy</Link><DocumentLink file="payment-refund-terms.pdf">Payment &amp; Refund Terms</DocumentLink></div></section>
</div>}
