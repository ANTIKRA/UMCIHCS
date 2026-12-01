import Link from "next/link";
import {TrackingForm} from "./tracking-form";
import s from "../application.module.css";
export const metadata={title:"Track Your Application Status"};
export default function Page(){return <section className={`container ${s.page}`}><Link href="/membership">← Back to Membership</Link><h1>Track Your Application Status</h1><p>Enter your Application ID and the email address you used when submitting your application to view the current status.</p><TrackingForm/></section>}
