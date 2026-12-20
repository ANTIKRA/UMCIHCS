"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function PaymentAutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 15000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}

export function CheckPayment({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function check() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/portal/payments/${id}/refresh`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to check with Flutterwave. Try again later.");
      setMessage(result.status === "paid" ? "Payment verified." : result.status === "failed" ? "Payment failed." : "Payment has not been confirmed yet.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to check payment.");
    } finally { setBusy(false); }
  }
  return <span><button type="button" onClick={check} disabled={busy}>{busy ? "Checking…" : "Check payment"}</button>{message && <span role="status"> {message}</span>}</span>;
}
