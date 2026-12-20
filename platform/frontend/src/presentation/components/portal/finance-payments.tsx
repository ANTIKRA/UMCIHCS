import { CheckPayment, PaymentAutoRefresh } from "@/presentation/components/portal/payment-status";
import { PaymentReconcileForm } from "@/presentation/components/portal/payment-reconcile-form";
import type { FinancePayment } from "@/modules/finance/payments";

export function FinancePayments({ items }: { items: FinancePayment[] }) {
  return <section className="portal-panel portal-table-wrap"><PaymentAutoRefresh/><p>Updates every 15 seconds while this page is open. Use Check payment to verify directly with Flutterwave.</p><table><thead><tr><th>Reference</th><th>Applicant or member</th><th>Payment reference</th><th>Amount</th><th>Status</th><th>Date</th><th>Verification</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td>{item.reference}</td><td>{item.applicant_name}</td><td>{item.tx_ref}</td><td>{item.currency} {Number(item.amount).toLocaleString("en-UG")}</td><td>{item.status}</td><td>{new Date(item.created_at).toLocaleDateString("en-UG")}</td><td>{item.kind!=="membership_office"&&item.status!=="paid"&&<CheckPayment id={item.id}/>} {item.kind!=="membership_office"&&item.application_id&&item.status!=="paid"&&<PaymentReconcileForm id={item.application_id}/>} {item.kind==="membership_office"&&"Office receipt"}</td></tr>)}{!items.length&&<tr><td colSpan={7}>No payment attempts yet.</td></tr>}</tbody></table></section>;
}
