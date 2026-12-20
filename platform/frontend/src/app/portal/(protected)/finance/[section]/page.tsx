import { IncomeAnalytics } from "@/presentation/components/portal/income-analytics";
import type { OverviewData } from "@/presentation/components/portal/financial-overview";
import { BankApprovalQueue } from "@/presentation/components/portal/bank-approval-queue";
import { BankCredits } from "@/presentation/components/portal/bank-credits";
import { FinancialReports } from "@/presentation/components/portal/financial-reports";
import { notFound, redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { financeSections } from "@/modules/finance/sections";
import { financePayments } from "@/modules/finance/payments";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { Expenditure } from "@/presentation/components/portal/expenditure";
import { GeneralLedger } from "@/presentation/components/portal/general-ledger";
import { IncomeRecords } from "@/presentation/components/portal/income-records";

export default async function FinanceSectionPage({ params }: { params: Promise<{ section: string }> }) {
  if (!await authorizedPortalActor("finance:manage")) redirect("/portal/dashboard");
  const { section } = await params;
  const selected = financeSections.find(item => item.slug === section && item.slug);
  if (!selected) notFound();
  if (section === "income") {
    const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Kampala",year:"numeric",month:"2-digit"}).formatToParts(new Date()),year=Number(parts.find(p=>p.type==="year")?.value),month=Number(parts.find(p=>p.type==="month")?.value),from=`${year}-${String(month).padStart(2,"0")}-01`,to=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
    const [payments,income,accounts,bankQueue,summary,overview]=await Promise.all([financePayments(),backendGet<{sources:string[];items:{id:string;source:string;payer:string;description:string;amount:number;receivedOn:string;accountName:string;reversedAt:string|null}[]}>("/api/portal/finance/income"),backendGet<{items:{id:string;name:string;code:string;accountType:string;isCash:boolean}[]}>("/api/portal/finance/accounts"),backendGet<{items:{id:string;applicationId:string;applicationReference:string;applicantName:string;reference:string;amount:number;method:string;receivedOn:string}[]}>("/api/portal/application-office-receipts"),backendGet<{total:number;month:number;quarter:number;year:number}>("/api/portal/finance/income-summary"),backendGet<OverviewData>(`/api/portal/finance-overview?from=${from}&to=${to}`)]);
    return <IncomeRecords items={income.items} sources={income.sources} accounts={accounts.items} payments={payments} analytics={<IncomeAnalytics summary={summary} initial={overview}/>} queue={<details className="income-bank-queue"><summary>Bank payments waiting for approval ({bankQueue.items.length})</summary><BankApprovalQueue items={bankQueue.items}/></details>}/>;
  }
  if (section === "expenditure") {
    const {items}=await backendGet<{items:{id:string;description:string;category:string;payee:string;amount:number;incurredOn:string}[]}>("/api/portal/finance/expenditure");
    return <div><header className="portal-page-head"><div><h1>Expenditure</h1><span>Record expenses incurred by the cooperative.</span></div></header><Expenditure items={items}/></div>;
  }
  if (section === "general-ledger") {
    const [accounts,entries]=await Promise.all([backendGet<{items:{id:string;code:string;name:string;accountType:string;isCash:boolean}[]}>("/api/portal/finance/accounts"),backendGet<{items:{id:string;entryDate:string;description:string;lines:{id:string;accountId:string;code:string;name:string;debit:number;credit:number;activity:string|null}[]}[]}>("/api/portal/finance/ledger")]);
    return <div><header className="portal-page-head"><div><h1>General Ledger</h1><span>Chart of accounts and manual balanced journals.</span></div></header><GeneralLedger accounts={accounts.items} entries={entries.items}/></div>;
  }
  if (section === "banking-reconciliation") {
    const credits=await backendGet<{items:{id:string;reference:string;amount:number;receivedOn:string}[]}>("/api/portal/finance/bank-credits");
    return <div><header className="portal-page-head"><div><h1>Banking &amp; Reconciliation</h1><span>Record bank credits to compare with Flutterwave settlements.</span></div></header><BankCredits items={credits.items}/></div>;
  }
  if (section === "financial-reports") return <FinancialReports/>;
  return <div><header className="portal-page-head"><div><h1>{selected.label}</h1><span>Finance</span></div></header><section className="portal-panel" style={{ padding: "24px" }}><p>This section is not available yet.</p></section></div>;
}
