import { Controller, Get, HttpException, Inject, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';

@Controller('api/portal/finance-overview')
export class FinanceOverviewController {
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 @Get() async overview(@Req() req:Request,@Query('from') from:string,@Query('to') to:string){
  const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)throw new HttpException('Authentication required.',401);if(!actor.roles.some((role:string)=>['super_admin','financial_admin'].includes(role)))throw new HttpException('Access denied.',403);
  if(!z.iso.date().safeParse(from).success||!z.iso.date().safeParse(to).success||from>to||(Date.parse(to)-Date.parse(from))>366*5*86400000)throw new HttpException('Select a valid reporting period of up to five years.',400);
  const [daily,sources,accounts,queue,activity]=await Promise.all([
   this.db.pool.query(`SELECT to_char(j.entry_date,'YYYY-MM-DD') AS date,a.account_type AS kind,COALESCE(SUM(CASE WHEN a.account_type='income' THEN l.credit-l.debit ELSE l.debit-l.credit END),0)::text AS amount FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id JOIN finance_accounts a ON a.id=l.account_id WHERE j.entry_date BETWEEN $1::date AND $2::date AND a.account_type IN ('income','expense') GROUP BY j.entry_date,a.account_type ORDER BY j.entry_date`,[from,to]),
   this.db.pool.query(`SELECT a.account_type AS kind,COALESCE(CASE WHEN j.source_type IN ('income','income_reversal') THEN i.source WHEN j.source_type IN ('expenditure','expenditure_reversal') THEN e.category END,a.name) AS name,COALESCE(SUM(CASE WHEN a.account_type='income' THEN l.credit-l.debit ELSE l.debit-l.credit END),0)::text AS amount FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id JOIN finance_accounts a ON a.id=l.account_id LEFT JOIN finance_income_records i ON j.source_type IN ('income','income_reversal') AND i.id=j.source_id LEFT JOIN finance_expenditures e ON j.source_type IN ('expenditure','expenditure_reversal') AND e.id=j.source_id WHERE j.entry_date BETWEEN $1::date AND $2::date AND a.account_type IN ('income','expense') GROUP BY a.account_type,2 ORDER BY a.account_type,2`,[from,to]),
   this.db.pool.query(`SELECT a.name,a.code,COALESCE(SUM(CASE WHEN j.id IS NOT NULL THEN l.debit-l.credit ELSE 0 END),0)::text AS balance FROM finance_cash_accounts c JOIN finance_accounts a ON a.id=c.account_id LEFT JOIN finance_journal_lines l ON l.account_id=a.id LEFT JOIN finance_journals j ON j.id=l.journal_id AND j.entry_date<=(now() AT TIME ZONE 'Africa/Kampala')::date GROUP BY a.id ORDER BY a.code`),
   this.db.pool.query("SELECT COUNT(*)::int AS count FROM application_office_receipts WHERE status='pending'"),
   this.db.pool.query(`SELECT j.id,j.description,to_char(j.entry_date,'YYYY-MM-DD') AS date,j.source_type AS kind,COALESCE(SUM(CASE WHEN a.account_type IN ('income','equity') THEN l.credit-l.debit WHEN a.account_type='expense' THEN l.debit-l.credit ELSE 0 END),0)::text AS amount FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id JOIN finance_accounts a ON a.id=l.account_id WHERE j.entry_date BETWEEN $1::date AND $2::date GROUP BY j.id ORDER BY j.entry_date DESC,j.created_at DESC LIMIT 6`,[from,to])
  ]);
  let flutterwaveBalance:number|null=null;const key=process.env.FLW_SECRET_KEY;
  if(key)try{const response=await fetch('https://api.flutterwave.com/v3/balances/UGX',{headers:{Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(5000)});if(response.ok){const payload=await response.json() as any;const balance=payload?.data?.available_balance;if(payload?.status==='success'&&balance!==null&&balance!==undefined&&Number.isFinite(Number(balance)))flutterwaveBalance=Number(balance)}}catch{/* Provider balance can be temporarily unavailable. */}
  const values=(rows:any[])=>rows.map(row=>({...row,amount:Number(row.amount)}));const byDay=values(daily.rows),breakdown=values(sources.rows);
  return{from,to,income:byDay.filter((x:any)=>x.kind==='income').reduce((n:number,x:any)=>n+x.amount,0),expenditure:byDay.filter((x:any)=>x.kind==='expense').reduce((n:number,x:any)=>n+x.amount,0),daily:byDay,breakdown,accounts:accounts.rows.map((row:any)=>({...row,balance:Number(row.balance)})),bankBalance:null,flutterwaveBalance,pendingBankPayments:queue.rows[0].count,activity:values(activity.rows)};
 }
}
