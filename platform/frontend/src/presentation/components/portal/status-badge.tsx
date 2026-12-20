import type { ApplicantType, ApplicationStatus } from "@/modules/membership/domain/models";
export function StatusBadge({status}:{status:ApplicationStatus}){return <span className={`portal-badge status-${status}`}><i/>{({pending_payment:"Awaiting payment",pending:"Ready for review",under_review:"Under review",clarification_requested:"Awaiting information",approved:"Approved",rejected:"Rejected"}[status])}</span>}
export function ApplicantBadge({type}:{type:ApplicantType}){return <span className={`portal-badge type-${type}`}>{type==="individual"?"Individual":"Organisation"}</span>}
