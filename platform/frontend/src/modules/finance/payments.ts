import { backendGet } from "@/modules/shared/infrastructure/backend-client";

export type FinancePayment = { id: string; kind?:string; application_id: string | null; tx_ref: string; amount: number; currency: string; status: string; created_at: string; reference: string; applicant_name: string };
export async function financePayments() { return (await backendGet<{ items: FinancePayment[] }>("/api/portal/payments")).items; }
