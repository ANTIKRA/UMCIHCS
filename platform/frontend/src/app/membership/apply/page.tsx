import Link from "next/link";
import {OnlineMembershipApplicationForm} from "@/presentation/components/forms/online-membership-application-form";
import styles from "../application.module.css";
export const metadata={title:"Membership Application"};
export default function ApplyPage(){return <section className={styles.applicationBackdrop}><div className={`container ${styles.page} ${styles.applicationPage}`}><Link href="/membership">← Back to Membership</Link><h1>Membership Application</h1><p>Complete the application and provide the documents requested for your membership category.</p><OnlineMembershipApplicationForm/></div></section>}
