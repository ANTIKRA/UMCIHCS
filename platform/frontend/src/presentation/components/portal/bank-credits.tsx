"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Credit = { id: string; reference: string; amount: number; receivedOn: string };

export function BankCredits({ items }: { items: Credit[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, data = new FormData(form);
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/portal/finance/bank-credits", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: data.get("reference"), amount: Number(data.get("amount")), receivedOn: data.get("receivedOn") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "Could not record bank credit.");
      form.reset(); setMessage("Bank credit recorded."); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not record bank credit."); }
    finally { setBusy(false); }
  }
  return <>
    <form className="portal-panel finance-expense-form" onSubmit={submit}>
      <h2>Record a bank credit</h2>
      <p>Enter credits from the bank statement using the Flutterwave disbursement reference. Entries are compared by exact reference and amount; verify them against the statement.</p>
      <div><label>Disbursement reference<input name="reference" maxLength={160} required /></label><label>Amount (UGX)<input name="amount" type="number" min="1" max="1000000000000" step="1" required /></label><label>Bank credit date<input name="receivedOn" type="date" required /></label></div>
      <button className="portal-primary-button" disabled={busy}>{busy ? "Saving…" : "Record credit"}</button>
    </form>
    {message && <p role="status">{message}</p>}
    <section className="portal-panel portal-table-wrap"><h2>Recorded bank credits</h2><table><thead><tr><th>Reference</th><th>Date</th><th>Amount (UGX)</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>{item.reference}</td><td>{new Date(item.receivedOn).toLocaleDateString("en-UG", { timeZone: "UTC" })}</td><td>{Number(item.amount).toLocaleString("en-UG")}</td></tr>)}{!items.length && <tr><td colSpan={3}>No bank credits recorded.</td></tr>}</tbody></table></section>
  </>;
}
