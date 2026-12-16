import type { ApplicationFilters, ApplicationStats, ApplicationStatus, Member, MembershipApplicationDetail, MembershipApplicationSummary, NewApplication, NewMember, PortalMessage } from "../domain/models";

export interface MembershipRepository {
  applicationStats(): Promise<ApplicationStats>;
  listApplications(filters?: ApplicationFilters): Promise<MembershipApplicationSummary[]>;
  getApplication(id: string): Promise<MembershipApplicationDetail | null>;
  createApplication(application: NewApplication): Promise<{ id: string; reference: string }>;
  acknowledgePayment(id:string):Promise<void>;
  savePaymentLink(id: string, link: string): Promise<void>;
  confirmPayment(id: string, transactionId: string): Promise<void>;
  updateApplicationStatus(id: string, status: ApplicationStatus, actorId: string, actorName: string, reason?: string): Promise<void>;
  addReviewNote(id: string, body: string, actorId: string, actorName: string): Promise<void>;
  addApplicationMessage(id: string, message: PortalMessage): Promise<void>;
  approveApplication(id: string, actorId: string, actorName: string): Promise<Member>;
  listMembers(query?: string): Promise<Member[]>;
  getMember(id: string): Promise<Member | null>;
  createMember(member: NewMember, actorId: string): Promise<Member>;
  addMemberMessage(id: string, message: PortalMessage): Promise<void>;
}
