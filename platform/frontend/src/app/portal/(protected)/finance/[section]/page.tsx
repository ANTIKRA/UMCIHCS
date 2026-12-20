import { BankApprovalQueue } from "@/presentation/components/portal/bank-approval-queue";
import { BankCredits } from "@/presentation/components/portal/bank-credits";
import { FinancialReports } from "@/presentation/components/portal/financial-reports";
import { notFound, redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { financeSections } from "@/modules/finance/sections";
import { financePayments } from "@/modules/finance/payments";
import { FinancePayments } from "@/presentation/components/portal/finance-payments";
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
    const [payments,trend,income,accounts,bankQueue] = await Promise.all([financePayments(),backendGet<{items:{month:string;amount:string}[]}>("/api/portal/finance/income-trend"),backendGet<{sources:string[];items:{id:string;source:string;payer:string;description:string;amount:number;receivedOn:string;accountName:string;reversedAt:string|null}[]}>("/api/portal/finance/income"),backendGet<{items:{id:string;name:string;code:string;accountType:string;isCash:boolean}[]}>("/api/portal/finance/accounts"),backendGet<{items:{id:string;applicationId:string;applicationReference:string;applicantName:string;reference:string;amount:number;method:string;receivedOn:string}[]}>("/api/portal/application-office-receipts")]);
    const items=payments.filter(item => item.status === "paid");
    const maximum=Math.max(1,...trend.items.map(item=>Math.abs(Number(item.amount))));
    return <div><header className="portal-page-head"><div><h1>Income Register</h1><span>Income posted to the general ledger and verified payments.</span></div></header><BankApprovalQueue items={bankQueue.items}/><section className="portal-panel finance-trend"><h2>Income trend</h2><p>Net income-account postings for the last six months (UGX). New verified payments and expenses post automatically; earlier transactions are not included automatically.</p><div className="finance-trend-bars" role="list" aria-label="Monthly income-account postings">{trend.items.map(item=>{const value=Number(item.amount);return <div key={item.month} role="listitem" aria-label={`${item.month}: ${value.toLocaleString('en-UG')} UGX`}><span>{value.toLocaleString('en-UG')}</span><div className="finance-trend-track"><div className={value<0?'negative':''} style={{height:`${Math.max(value===0?0:3,Math.abs(value)/maximum*100)}%`}}/></div><small>{new Date(`${item.month}-01T00:00:00Z`).toLocaleDateString('en-UG',{month:'short',year:'2-digit',timeZone:'UTC'})}</small></div>})}</div><small>Negative amounts are shown in red. Based on posted journals.</small></section><IncomeRecords items={income.items} sources={income.sources} accounts={accounts.items}/><h2>Verified payment attempts</h2><p>Latest 2,000 attempts. Share capital is not income.</p><FinancePayments items={items}/></div>;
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
