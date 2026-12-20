"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ApplicationStatus } from "@/modules/membership/domain/models";

type Decision = "approved" | "rejected" | "clarification_requested";
export function ApplicationActions({id,canReview,canDecide,status,showNotes=false}:{id:string;canReview:boolean;canDecide:boolean;status?:ApplicationStatus;showNotes?:boolean}) {
  const router=useRouter();
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[decision,setDecision]=useState<Decision|null>(null),[remarks,setRemarks]=useState("");
  async function update(next:ApplicationStatus,reason?:string) {
    const response=await fetch(`/api/portal/applications/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:next,reason})});
    const data=await response.json();if(!response.ok)throw new Error(data.error??"The status could not be updated.");return data as {emailSent?:boolean|null};
  }
  async function saveDecision(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!decision)return;setBusy(true);setMessage("");let sent=false;
    try {
      if(decision==="clarification_requested"){
        const response=await fetch(`/api/portal/applications/${id}/request-information`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({body:remarks})});
        const data=await response.json();if(!response.ok)throw new Error(data.error??"The email could not be sent.");sent=true;
      }
      const result:{emailSent?:boolean|null}=decision==="clarification_requested"?{}:await update(decision,remarks.trim()||undefined);setDecision(null);setRemarks("");if(result.emailSent===false)setMessage("The decision was saved, but the email could not be sent. Contact the applicant directly.");router.refresh();
    } catch(error){setMessage((sent?"The email was sent, but the status could not be updated. ":"")+(error instanceof Error?error.message:"The service is unavailable."));}
    finally{setBusy(false);}
  }
  async function markReview(){setBusy(true);setMessage("");try{await update("under_review");router.refresh();}catch(error){setMessage(error instanceof Error?error.message:"The status could not be updated.");}finally{setBusy(false);}}
  async function note(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);const form=event.currentTarget;setMessage("");try{const response=await fetch(`/api/portal/applications/${id}/notes`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({body:String(new FormData(form).get("body"))})});if(!response.ok)throw new Error("The note could not be saved.");form.reset();router.refresh();}catch(error){setMessage(error instanceof Error?error.message:"The note could not be saved.");}finally{setBusy(false);}}
  const titles={approved:"Approve application",rejected:"Reject application",clarification_requested:"Request additional information"};
  return <>{!showNotes&&<div className="portal-detail-actions">{canReview&&status!=="under_review"&&<button type="button" onClick={markReview} disabled={busy}>Start review</button>}{canReview&&status==="under_review"&&<button className="clarify" type="button" onClick={()=>setDecision("clarification_requested")} disabled={busy}>Request information</button>}{canDecide&&status==="under_review"&&<button className="reject" type="button" onClick={()=>setDecision("rejected")} disabled={busy}>Reject</button>}{canDecide&&status==="under_review"&&<button className="approve" type="button" onClick={()=>setDecision("approved")} disabled={busy}>Approve</button>}</div>}{showNotes&&canReview&&<form className="portal-note-form" onSubmit={note}><textarea name="body" required minLength={3} maxLength={2000} placeholder="Add a private review note…"/><button disabled={busy}>{busy?"Saving…":"Add note"}</button></form>}{message&&<p className="portal-form-error" role="alert">{message}</p>}{decision&&<div className="portal-dialog-backdrop"><form className="portal-dialog" role="dialog" aria-modal="true" aria-labelledby="decision-title" onSubmit={saveDecision}><h2 id="decision-title">{titles[decision]}</h2><p>{decision==="clarification_requested"?"The request will be sent to the applicant’s email address.":"Confirm your decision for this application."}</p><label>{decision==="rejected"?"Reason for rejection (required)":decision==="clarification_requested"?"Information requested (required)":"Remarks (optional)"}<textarea value={remarks} onChange={event=>setRemarks(event.target.value)} required={decision!=="approved"} minLength={decision==="clarification_requested"?3:undefined} maxLength={2000}/></label>{message&&<p className="portal-form-error" role="alert">{message}</p>}<div><button type="button" disabled={busy} onClick={()=>{setDecision(null);setMessage("");}}>Cancel</button><button className="portal-primary-button" disabled={busy}>{busy?"Saving…":decision==="clarification_requested"?"Send request":"Confirm"}</button></div></form></div>}</>;
}
