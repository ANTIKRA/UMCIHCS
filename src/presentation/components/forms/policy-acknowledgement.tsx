"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { privacyPolicy, paymentTerms } from "@/content/policies";
import { PolicyContent } from "@/presentation/components/policy-content";
import s from "./policy-acknowledgement.module.css";
export function PolicyAcknowledgement({ onContinue }: { onContinue: () => void }) {
 const dialog = useRef<HTMLDialogElement>(null);
 const reading = useRef<HTMLDivElement>(null);
 const [policy, setPolicy] = useState<"privacy" | "payment">("privacy");
 const [acknowledged, setAcknowledged] = useState(false);
 useEffect(() => { const element = dialog.current; if (element && !element.open) element.showModal(); return () => { if (element?.open) element.close(); }; }, []);
 function selectPolicy(next: "privacy" | "payment") { setPolicy(next); reading.current?.scrollTo({ top: 0 }); }
 return <dialog ref={dialog} className={s.dialog} aria-labelledby="policy-dialog-title" aria-describedby="policy-dialog-description" onCancel={event => event.preventDefault()}>
  <div className={s.shell}><header className={s.header}><p className={s.eyebrow}>UMCIHCS membership</p><h2 id="policy-dialog-title">Before you apply</h2><p id="policy-dialog-description">Please review the Privacy Policy and Payment &amp; Refund Terms before continuing.</p></header>
   <div className={s.tabs} role="group" aria-label="Choose a document"><button type="button" aria-pressed={policy === "privacy"} onClick={() => selectPolicy("privacy")}>Privacy Policy</button><button type="button" aria-pressed={policy === "payment"} onClick={() => selectPolicy("payment")}>Payment &amp; Refund Terms</button></div>
   <div ref={reading} className={s.reading} tabIndex={0} aria-label={policy === "privacy" ? "Privacy Policy text" : "Payment and Refund Terms text"}><h2>{policy === "privacy" ? "Privacy Policy" : "Membership Payment Terms"}</h2><PolicyContent blocks={policy === "privacy" ? privacyPolicy : paymentTerms} compact/></div>
   <div className={s.actions}><label className={s.check}><input type="checkbox" checked={acknowledged} onChange={event => setAcknowledged(event.target.checked)}/><span>I acknowledge that the Privacy Policy and Payment &amp; Refund Terms have been made available to me.</span></label><button type="button" className={s.continue} disabled={!acknowledged} onClick={onContinue}>Continue to application</button><Link className={s.back} href="/membership">Back to membership</Link></div>
  </div>
 </dialog>;
}
