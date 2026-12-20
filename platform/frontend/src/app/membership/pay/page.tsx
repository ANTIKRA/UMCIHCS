import Link from "next/link";
import { PayButton } from "./pay-button";
import { onlinePaymentsEnabled } from "@/config/backend";
import s from "../application.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"Membership Payment",referrer:"no-referrer",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{token?:string}>}){const token=(await searchParams).token??"";return <section className={`container ${s.page}`}><Link href="/membership">← Back to Membership</Link><h1>Membership Payment</h1><section className={s.panel}><h2 className={s.bar}>Secure payment</h2><div className={s.body}>{!onlinePaymentsEnabled?<p>Online payment is not available yet. Please contact the cooperative for the next steps.</p>:token?<><p>Review the full fee declaration below before proceeding to secure payment.</p><PayButton token={token}/></>:<p>Use a payment link from your application or <Link href="/membership/track">track your application</Link>.</p>}</div></section></section>;}
