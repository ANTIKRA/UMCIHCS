import Link from "next/link";
import {existsSync} from "node:fs";
import {join} from "node:path";
import {MembershipApplicationForm} from "@/presentation/components/forms/membership-application-form";
import styles from "../application.module.css";
export const metadata={title:"Membership Application"};
export default function ApplyPage(){return <section className={`container ${styles.page}`}><Link href="/membership">← Back to Membership</Link><h1>Membership Application</h1><p>Provide your basic information and upload your completed membership application form and supporting documents.</p><p>Haven’t completed the application form? {existsSync(join(process.cwd(),"public/documents/membership-application-form.pdf"))?<a href="/documents/membership-application-form.pdf" download>Download application form ↗</a>:<Link href="/membership#process">Application form not yet available</Link>}</p><MembershipApplicationForm/></section>}
