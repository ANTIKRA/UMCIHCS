import { OfficeReceipts } from "@/presentation/components/portal/office-receipts";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { financePayments } from "@/modules/finance/payments";
import { FinancePayments } from "@/presentation/components/portal/finance-payments";

export const dynamic = "force-dynamic";
export default async function FinancePage() {
  if (!await authorizedPortalActor("finance:manage")) redirect("/portal/dashboard");
  const [items,office,accounts] = await Promise.all([financePayments(),backendGet<{items:{id:string;applicationId:string;applicationReference:string;applicantName:string;reference:string;amount:number;method:string;receivedOn:string}[]}>("/api/portal/application-office-receipts"),backendGet<{items:{id:string;name:string;code:string;accountType:string}[]}>("/api/portal/finance/accounts")]);
  const paid = items.filter(item => item.status === "paid" && item.currency === "UGX");
  const pending = items.filter(item => ["pending", "creating"].includes(item.status));
  const total = paid.reduce((sum, item) => sum + Number(item.amount), 0);
  return <div><header className="portal-page-head"><div><h1>Financial Overview</h1><span>Verified payments and payment attempts recorded by the system.</span></div><Link href="/portal/finance/income">View payments received</Link></header><section className="portal-stats portal-member-stats"><article><span>Verified payments</span><strong>UGX {total.toLocaleString("en-UG")}</strong><small>Within the latest 2,000 attempts</small></article><article><span>Payments verified</span><strong>{paid.length}</strong><small>Membership and share purchases</small></article><article><span>Pending attempts</span><strong>{pending.length}</strong><small>Not yet verified</small></article></section><section className="portal-panel" style={{padding:20,margin:"20px 0"}}><h2>Office receipts awaiting verification</h2>{office.items.length?office.items.map(r=><div key={r.id}><h3>{r.applicationReference} · {r.applicantName}</h3><OfficeReceipts applicationId={r.applicationId} amount={Number(r.amount)} receipts={[{...r,status:"pending"}]} canRecord={false} canVerify accounts={accounts.items}/></div>):<p>No receipts awaiting verification.</p>}</section><h2>Payment activity</h2><FinancePayments items={items}/><p>Balances, expenditure and other financial reports are not yet available.</p></div>;
}
