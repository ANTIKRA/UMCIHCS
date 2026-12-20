import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import type { ApplicationFilters, ApplicationStats, Member, MembershipApplicationDetail, MembershipApplicationSummary } from "../domain/models";
type List = { items: MembershipApplicationSummary[]; stats: ApplicationStats };
function query(filters: ApplicationFilters = {}) { const q = new URLSearchParams(); if (filters.query) q.set("q", filters.query); if (filters.status) q.set("status", filters.status); if (filters.applicantType) q.set("type", filters.applicantType); return q.toString(); }
export function membershipRepository() { return {
  async applicationStats() { return (await backendGet<List>("/api/portal/applications")).stats; },
  async listApplications(filters: ApplicationFilters = {}) { return (await backendGet<List>(`/api/portal/applications?${query(filters)}`)).items; },
  async getApplication(id: string) { try { return await backendGet<MembershipApplicationDetail>(`/api/portal/applications/${encodeURIComponent(id)}`); } catch { return null; } },
  async listMembers(query = "") { return (await backendGet<{ items: Member[] }>(`/api/portal/members?q=${encodeURIComponent(query)}`)).items; },
  async getMember(id: string) { try { return await backendGet<Member>(`/api/portal/members/${encodeURIComponent(id)}`); } catch { return null; } },
}; }
