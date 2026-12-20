"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";

export function ApplicationCreateForm() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [paymentUrl,setPaymentUrl]=useState("");
  async function next() {
    const fields = document.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-applicant-field]");
    for (const field of fields) if (!field.reportValidity()) return;
    setBusy(true);setMessage("");try{const email=document.querySelector<HTMLInputElement>('[name="email"]')?.value,phone=document.querySelector<HTMLInputElement>('[name="phone_primary"]')?.value;const response=await fetch('/api/portal/applications/check-duplicates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,phone})});const result=await response.json();if(!response.ok)throw new Error(result.error??'Could not check existing applications.');if(result.items.length&&!window.confirm(`Existing application(s): ${result.items.map((item:{reference:string;applicantName:string})=>`${item.reference} — ${item.applicantName}`).join(', ')}. Continue creating another application?`))return;setStep(1)}catch(error){setMessage(error instanceof Error?error.message:'Could not check existing applications.')}finally{setBusy(false)}
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/portal/membership-applications", { method: "POST", body: new FormData(event.currentTarget) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Application could not be saved.");
      setReference(result.reference);setPaymentUrl(result.paymentUrl??"");
    } catch (error) { setMessage(error instanceof Error ? error.message : "The service is unavailable."); }
    finally { setBusy(false); }
  }
  if (reference) return <section className="portal-panel portal-register-form"><h2>Application saved</h2><p>Application ID: <strong>{reference}</strong></p><p>The applicant’s acknowledgement and payment link have been queued for email. Payment must be verified before review.</p>{paymentUrl&&<a href={paymentUrl}>Open the payment page</a>}<Link className="portal-primary-button" href="/portal/membership/applications">Back to applications</Link></section>;
  return <form className="portal-panel portal-register-form" onSubmit={submit}>
    <div hidden={step !== 0}>
      <h2>Application information</h2><p>Provide the applicant’s details.</p>
      <div className="portal-form-grid">
        <label>Date received *<input data-applicant-field name="date_received" type="date" required /></label>
        <label>Membership category *<select data-applicant-field name="membership_category" required defaultValue=""><option value="" disabled>Select category</option><option value="ordinary">Ordinary member</option><option value="business">Business member</option></select></label>
        <label>Full legal name *<input data-applicant-field name="full_name" minLength={2} maxLength={180} required /></label>
        <label>Gender (optional)<select name="gender" defaultValue=""><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label>
        <label>District / city *<input data-applicant-field name="district_city" maxLength={180} required /></label>
        <label>Phone number *<input data-applicant-field name="phone_primary" type="tel" pattern="\+[1-9][0-9]{7,14}" placeholder="+256..." required /></label>
        <label>Email address *<input data-applicant-field name="email" type="email" maxLength={200} required /></label>
        <label>Number of shares *<input data-applicant-field name="shares" type="number" min="2" max="100000" defaultValue="2" required /></label>
      </div>
      {message&&<p role="alert" className="portal-form-error">{message}</p>}<footer><Link href="/portal/membership/applications">Cancel</Link><button type="button" disabled={busy} className="portal-primary-button" onClick={next}>Next: Supporting documents</button></footer>
    </div>
    <div hidden={step !== 1}>
      <h2>Supporting documents</h2><p>Upload the documents for the applicant.</p>
      <div className="portal-form-grid">
        <label>National ID / passport *<input name="identity" type="file" accept=".pdf,image/jpeg,image/png" required /></label>
        <label>Passport photograph *<input name="portrait" type="file" accept="image/jpeg,image/png" required /></label>
        <label>Signed application form *<input name="signed_form" type="file" accept="application/pdf" required /></label>
      </div>
      <p><label><input type="checkbox" name="declaration_accurate" required /> I confirm the details were provided by the applicant.</label></p>
      <p><label><input type="checkbox" name="declaration_review" required /> I understand the application is subject to review.</label></p>
      <p><label><input type="checkbox" name="policy_acknowledged" required /> I confirm the applicant was given the privacy policy and payment and refund terms.</label></p>
      <input type="hidden" name="policy_version" value="2026-12-03" />
      {message && <p className="portal-form-error" role="alert">{message}</p>}
      <footer><button type="button" onClick={() => setStep(0)}>Back</button><button className="portal-primary-button" disabled={busy}>{busy ? "Saving…" : "Submit application"}</button></footer>
    </div>
  </form>;
}
