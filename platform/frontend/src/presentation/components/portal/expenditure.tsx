"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Expenditure = { id:string; description:string; category:string; payee:string; amount:number; incurredOn:string };
export function Expenditure({items}:{items:Expenditure[]}) {
 const router=useRouter();
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>) {
  event.preventDefault(); const form=event.currentTarget;const data=new FormData(form);setBusy(true);setMessage("");
  try {
   const response=await fetch('/api/portal/finance/expenditure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({description:data.get('description'),category:data.get('category'),payee:data.get('payee'),amount:Number(data.get('amount')),incurredOn:data.get('incurredOn')})});
   if(!response.ok) throw new Error('Could not save expenditure. Check your entries and try again.');
   form.reset();setMessage('Expenditure recorded.');router.refresh();
  } catch(error) {setMessage(error instanceof Error?error.message:'Could not save expenditure.');} finally {setBusy(false);}
 }
 return <><form className="portal-panel finance-expense-form" onSubmit={submit}><h2>Record expenditure</h2><div><label>Description<input name="description" required maxLength={200}/></label><label>Category<input name="category" required maxLength={100}/></label><label>Payee<input name="payee" required maxLength={200}/></label><label>Amount (UGX)<input name="amount" type="number" min="1" max="1000000000000" step="1" required/></label><label>Date incurred<input name="incurredOn" type="date" required/></label></div><p>Recording expenditure does not make or confirm a payment.</p><button className="portal-primary-button" disabled={busy}>{busy?'Saving…':'Record expenditure'}</button>{message&&<p role="status">{message}</p>}</form><section className="portal-panel portal-table-wrap"><table><thead><tr><th>Date incurred</th><th>Description</th><th>Category</th><th>Payee</th><th>Amount</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td>{new Date(item.incurredOn).toLocaleDateString('en-UG',{timeZone:'UTC'})}</td><td>{item.description}</td><td>{item.category}</td><td>{item.payee}</td><td>UGX {Number(item.amount).toLocaleString('en-UG')}</td></tr>)}{!items.length&&<tr><td colSpan={5}>No expenditure recorded.</td></tr>}</tbody></table></section></>;
}
