export const applicationStatuses = ["pending_payment", "pending", "under_review", "clarification_requested", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ApplicantType = "individual" | "organization";

export type MembershipApplicationSummary = {
  id: string;
  reference: string;
  applicationMode?: "self" | "admin";
  applicantType: ApplicantType;
  categoryName?: string;
  applicantName: string;
  email: string;
  phone: string;
  location: string;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  paidAt?: string | null;
  bankPending?: boolean;
};

export type ReviewNote = { id: string; body: string; authorName: string; createdAt: string };
export type ApplicationEvent = { id: string; eventType: string; description: string; actorName: string | null; createdAt: string };
export type ApplicationDocument = { key: string; name: string; type: string; size: number; label?: string };
export type InboundMessage = { id:string; sender:string; subject:string; body:string; receivedAt:string; attachments:{id:string;name:string;type:string;size:number|null}[] };
export type PortalMessage = { id: string; body: string; authorName: string; authorEmail: string; recipientEmail: string; createdAt: string };

export type MembershipApplicationDetail = MembershipApplicationSummary & {
  data: Record<string, unknown>;
  document: ApplicationDocument | null;
  documents?: ApplicationDocument[];
  informationRequests?: {id:string;requestText:string;createdAt:string;acceptedAt:string|null}[];
  officeReceipts?: {id:string;reference:string;amount:number;method:string;receivedOn:string;status:string;rejectionReason?:string|null}[];
  payment?: { baseAmount?:number; reference: string; amount: number; transactionId?: string; paidAt?: string; link?: string };
  rejectionReason?: string;
  notes: ReviewNote[];
  timeline: ApplicationEvent[];
  messages?: PortalMessage[];
  incomingMessages?: InboundMessage[];
};

export type Member = {
  id: string;
  applicationId?: string;
  memberNumber: string;
  memberType: ApplicantType;
  categoryName?: string;
  displayName: string;
  email: string;
  phone: string;
  location: string;
  status: "active" | "inactive" | "provisional";
  admittedAt: string;
  gender?: string;
  shares?: number;
  additionalShares?: number;
  additionalShareCapital?: number;
  notes?: ReviewNote[];
  events?: ApplicationEvent[];
  messages?: PortalMessage[];
};

export type ApplicationFilters = { query?: string; status?: ApplicationStatus; applicantType?: ApplicantType };
export type ApplicationStats = Record<ApplicationStatus | "all", number>;
export type NewApplication = Omit<MembershipApplicationSummary, "id" | "status" | "reviewedAt"> & { data: Record<string, unknown>; document: ApplicationDocument | null; documents?: ApplicationDocument[]; payment?: MembershipApplicationDetail["payment"] };
export type NewMember = Omit<Member, "id" | "memberNumber" | "admittedAt"> & { memberNumber?: string; admittedAt?: string };
