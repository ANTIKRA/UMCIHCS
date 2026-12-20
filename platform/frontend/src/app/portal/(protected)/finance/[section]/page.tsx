import { IncomeTabs } from "@/presentation/components/portal/income-tabs";
import { BankVerification, type BankReceipt } from "@/presentation/components/portal/bank-verification";
import { IncomeSummary } from "@/presentation/components/portal/income-analytics";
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

export default async function FinanceSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ tab?: string }> }) {
  if (!await authorizedPortalActor("finance:manage")) redirect("/portal/dashboard");
  const { section } = await params;
  const selected = financeSections.find(item => item.slug === section && item.slug) ?? (section === "general-ledger" ? {slug:section,label:"General Ledger"} : section === "banking-reconciliation" ? {slug:section,label:"Banking & Reconciliation"} : undefined);
  if (!selected) notFound();
  if (section === "income") {
    const [payments,income,accounts,summary,history,search]=await Promise.all([financePayments(),backendGet<{sources:string[];items:{id:string;source:string;payer:string;description:string;amount:number;receivedOn:string;accountName:string;reversedAt:string|null}[]}>("/api/portal/finance/income"),backendGet<{items:{id:string;name:string;code:string;accountType:string;isCash:boolean}[]}>("/api/portal/finance/accounts"),backendGet<{total:number;month:number;quarter:number;year:number}>("/api/portal/finance/income-summary"),backendGet<{items:BankReceipt[]}>("/api/portal/application-office-receipts/history"),searchParams]);
    const pending=history.items.filter(item=>item.status==="pending");
    return <IncomeTabs initialTab={search.tab==="bank-verification"?"bank-verification":"register"} pendingCount={pending.length} register={<IncomeRecords items={income.items} sources={income.sources} accounts={accounts.items} payments={payments} summary={<IncomeSummary summary={summary}/>}/>} bankVerification={<BankVerification pending={pending} history={history.items}/>}/>;
  }
  if (section === "expenditure") {
    const [expenses,accounts]=await Promise.all([backendGet<{items:import("@/presentation/components/portal/expenditure").Expense[]}>("/api/portal/finance/expenditure"),backendGet<{items:{id:string;name:string;code:string;accountType:string}[]}>("/api/portal/finance/accounts")]);
    return <Expenditure items={expenses.items} accounts={accounts.items.filter(a=>a.accountType==="asset")}/>;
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
