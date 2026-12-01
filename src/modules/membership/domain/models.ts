export const applicationStatuses = ["pending_payment", "pending", "under_review", "clarification_requested", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ApplicantType = "individual" | "organization";

export type MembershipApplicationSummary = {
  id: string;
  reference: string;
  applicantType: ApplicantType;
  applicantName: string;
  email: string;
  phone: string;
  location: string;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt: string | null;
};

export type ReviewNote = { id: string; body: string; authorName: string; createdAt: string };
export type ApplicationEvent = { id: string; eventType: string; description: string; actorName: string | null; createdAt: string };
export type ApplicationDocument = { key: string; name: string; type: string; size: number; label?: string };
export type PortalMessage = { id: string; body: string; authorName: string; authorEmail: string; recipientEmail: string; createdAt: string };

export type MembershipApplicationDetail = MembershipApplicationSummary & {
  data: Record<string, unknown>;
  document: ApplicationDocument | null;
  documents?: ApplicationDocument[];
  payment?: { reference: string; amount: number; transactionId?: string; paidAt?: string; link?: string };
  rejectionReason?: string;
  notes: ReviewNote[];
  timeline: ApplicationEvent[];
  messages?: PortalMessage[];
};

export type Member = {
  id: string;
  memberNumber: string;
  memberType: ApplicantType;
  displayName: string;
  email: string;
  phone: string;
  location: string;
  status: "active" | "inactive";
  admittedAt: string;
  messages?: PortalMessage[];
};

export type ApplicationFilters = { query?: string; status?: ApplicationStatus; applicantType?: ApplicantType };
export type ApplicationStats = Record<ApplicationStatus | "all", number>;
export type NewApplication = Omit<MembershipApplicationSummary, "id" | "status" | "reviewedAt"> & { data: Record<string, unknown>; document: ApplicationDocument | null; documents?: ApplicationDocument[]; payment?: MembershipApplicationDetail["payment"] };
export type NewMember = Omit<Member, "id" | "memberNumber" | "admittedAt"> & { memberNumber?: string; admittedAt?: string };
