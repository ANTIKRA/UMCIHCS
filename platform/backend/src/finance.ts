import { Body, Controller, Get, HttpException, Inject, Param, Post, Put, Req } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';
import { postExpense, postIncome } from './ledger-posting.js';

const incomeSources=['Grants','Donations','Sponsorships','Training and Capacity Building Fees','Consultancy and Advisory Fees','Research and Project Income','Licensing Support Service Fees','Conference and Event Fees','Partnership Contributions','Commission Income','Sales of Goods and Merchandise','Rental Income','Interest Income','Investment Income','Other Income'] as const;

@Controller('api/portal/finance')
export class FinanceController {
 constructor(@Inject(Database) private readonly db:Database,@Inject(AuthService) private readonly auth:AuthService) {}
 private async actor(req:Request) {
  const actor=await this.auth.actor(req.cookies?.[cookie]);
  if(!actor) throw new HttpException('Authentication required.',401);
  if(!actor.roles.some((role:string)=>['super_admin','financial_admin'].includes(role))) throw new HttpException('Access denied.',403);
  return actor;
 }
 @Get('expenditure') async list(@Req() req:Request) {
  await this.actor(req);
  const result=await this.db.pool.query('SELECT id,description,category,payee,amount,incurred_on AS "incurredOn",created_at AS "createdAt" FROM finance_expenditures ORDER BY incurred_on DESC,created_at DESC LIMIT 2000');
  return {items:result.rows};
 }
 @Post('expenditure') async create(@Req() req:Request,@Body() body:unknown) {
  const actor=await this.actor(req);
  const parsed=z.object({description:z.string().trim().min(1).max(200),category:z.string().trim().min(1).max(100),payee:z.string().trim().min(1).max(200),amount:z.number().int().positive().max(1000000000000),incurredOn:z.iso.date()}).strict().safeParse(body);
  if(!parsed.success) throw new HttpException('Please enter valid expenditure details.',400);
  const {description,category,payee,amount,incurredOn}=parsed.data, id=randomUUID();
  const client=await this.db.pool.connect();
  try {
   await client.query('BEGIN');
   await client.query('INSERT INTO finance_expenditures(id,description,category,payee,amount,incurred_on,created_by) VALUES($1,$2,$3,$4,$5,$6,$7)',[id,description,category,payee,amount,incurredOn,actor.id]);
   await postExpense(client,id,amount,incurredOn,actor.id);
   await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_expenditure_recorded']);
   await client.query('COMMIT');
   return {id};
  } catch(error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
 }
 @Get('accounts') async accounts(@Req() req:Request) {
  await this.actor(req);
  const result=await this.db.pool.query('SELECT a.id,a.code,a.name,a.account_type AS "accountType",EXISTS(SELECT 1 FROM finance_cash_accounts c WHERE c.account_id=a.id) AS "isCash" FROM finance_accounts a ORDER BY a.code');
  return {items:result.rows};
 }
 @Get('income-summary') async incomeSummary(@Req() req:Request){await this.actor(req);const result=await this.db.pool.query(`SELECT COALESCE(SUM(l.credit-l.debit),0)::text AS total,COALESCE(SUM(l.credit-l.debit) FILTER (WHERE date_trunc('month',j.entry_date)=date_trunc('month',now() AT TIME ZONE 'Africa/Kampala')),0)::text AS month,COALESCE(SUM(l.credit-l.debit) FILTER (WHERE date_trunc('quarter',j.entry_date)=date_trunc('quarter',now() AT TIME ZONE 'Africa/Kampala')),0)::text AS quarter,COALESCE(SUM(l.credit-l.debit) FILTER (WHERE date_trunc('year',j.entry_date)=date_trunc('year',now() AT TIME ZONE 'Africa/Kampala')),0)::text AS year FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id JOIN finance_accounts a ON a.id=l.account_id WHERE a.account_type='income' AND j.entry_date<=(now() AT TIME ZONE 'Africa/Kampala')::date`);const row=result.rows[0];return{total:Number(row.total),month:Number(row.month),quarter:Number(row.quarter),year:Number(row.year)}}
 @Get('income') async income(@Req() req:Request) {
  await this.actor(req);const result=await this.db.pool.query('SELECT i.id,i.source,i.payer,i.description,i.amount,i.received_on AS "receivedOn",a.name AS "accountName",i.reversed_at AS "reversedAt" FROM finance_income_records i JOIN finance_accounts a ON a.id=i.receiving_account_id ORDER BY i.received_on DESC,i.created_at DESC');return{items:result.rows,sources:incomeSources};
 }
 @Post('income') async recordIncome(@Req() req:Request,@Body() body:unknown) {
  const actor=await this.actor(req);const parsed=z.object({source:z.enum(incomeSources),payer:z.string().trim().min(1).max(200),description:z.string().trim().min(1).max(300),amount:z.number().int().positive().max(1000000000000),receivedOn:z.iso.date(),receivingAccountId:z.uuid()}).strict().safeParse(body);
  if(!parsed.success)throw new HttpException('Enter valid income details.',400);const data=parsed.data,id=randomUUID(),client=await this.db.pool.connect();
  try{await client.query('BEGIN');const account=await client.query("SELECT id FROM finance_accounts WHERE id=$1 AND account_type='asset'",[data.receivingAccountId]);if(!account.rowCount)throw new HttpException('Select an asset account.',400);await client.query('INSERT INTO finance_income_records(id,source,payer,description,amount,received_on,receiving_account_id,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[id,data.source,data.payer,data.description,data.amount,data.receivedOn,data.receivingAccountId,actor.id]);await postIncome(client,id,data.amount,data.receivedOn,actor.id,data.receivingAccountId);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_income_recorded']);await client.query('COMMIT');return{id};}catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
 }
 @Post('income/:id/reverse') async reverseIncome(@Req() req:Request,@Param('id') id:string,@Body() body:unknown){const actor=await this.actor(req);const parsed=z.object({reason:z.string().trim().min(3).max(200)}).strict().safeParse(body);if(!parsed.success||!z.uuid().safeParse(id).success)throw new HttpException('Enter a valid reversal reason.',400);const client=await this.db.pool.connect();try{await client.query('BEGIN');const income=(await client.query('SELECT reversed_at FROM finance_income_records WHERE id=$1 FOR UPDATE',[id])).rows[0];if(!income)throw new HttpException('Income not found.',404);if(income.reversed_at)throw new HttpException('Income was already reversed.',409);const original=(await client.query("SELECT id FROM finance_journals WHERE source_type='income' AND source_id=$1",[id])).rows[0];if(!original)throw new HttpException('Original journal not found.',409);const lines=(await client.query('SELECT account_id,debit,credit FROM finance_journal_lines WHERE journal_id=$1',[original.id])).rows;if(lines.length<2)throw new HttpException('Original journal is incomplete.',409);const journal=randomUUID();await client.query("INSERT INTO finance_journals(id,entry_date,description,created_by,source_type,source_id) VALUES($1,(now() AT TIME ZONE 'Africa/Kampala')::date,$2,$3,'income_reversal',$4)",[journal,`Income reversal: ${parsed.data.reason}`,actor.id,id]);for(const line of lines)await client.query('INSERT INTO finance_journal_lines(id,journal_id,account_id,debit,credit) VALUES($1,$2,$3,$4,$5)',[randomUUID(),journal,line.account_id,line.credit,line.debit]);await client.query('UPDATE finance_income_records SET reversed_at=now(),reversal_journal_id=$2 WHERE id=$1',[id,journal]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_income_reversed']);await client.query('COMMIT');return{ok:true};}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}}
 @Post('accounts') async createAccount(@Req() req:Request,@Body() body:unknown) {
  const actor=await this.actor(req);
  const parsed=z.object({code:z.string().trim().regex(/^[A-Za-z0-9-]{1,30}$/),name:z.string().trim().min(1).max(150),accountType:z.enum(['asset','liability','equity','income','expense'])}).strict().safeParse(body);
  if(!parsed.success) throw new HttpException('Enter a valid account code, name and type.',400);
  const client=await this.db.pool.connect();const id=randomUUID();
  try {await client.query('BEGIN');await client.query('INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES($1,$2,$3,$4,$5)',[id,parsed.data.code,parsed.data.name,parsed.data.accountType,actor.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_account_created']);await client.query('COMMIT');return{id};}
  catch(error:any){await client.query('ROLLBACK');if(error.code==='23505')throw new HttpException('Account code already exists.',409);throw error;}finally{client.release();}
 }
 @Put('accounts/:id/cash') async cashAccount(@Req() req:Request,@Param('id') id:string,@Body() body:unknown){const actor=await this.actor(req);const p=z.object({isCash:z.boolean()}).strict().safeParse(body);if(!p.success||!z.uuid().safeParse(id).success)throw new HttpException('Invalid cash account.',400);const client=await this.db.pool.connect();try{await client.query('BEGIN');const account=(await client.query("SELECT id FROM finance_accounts WHERE id=$1 AND account_type='asset' FOR UPDATE",[id])).rows[0];if(!account)throw new HttpException('Select an asset account.',400);if(p.data.isCash)await client.query('INSERT INTO finance_cash_accounts(account_id,updated_by) VALUES($1,$2) ON CONFLICT(account_id) DO UPDATE SET updated_by=$2,updated_at=now()',[id,actor.id]);else await client.query('DELETE FROM finance_cash_accounts WHERE account_id=$1',[id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_cash_account_updated']);await client.query('COMMIT');return{ok:true}}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
 @Put('ledger-lines/:id/cash-flow') async cashFlowLine(@Req() req:Request,@Param('id') id:string,@Body() body:unknown){const actor=await this.actor(req);const p=z.object({activity:z.enum(['operating','investing','financing','transfer'])}).strict().safeParse(body);if(!p.success||!z.uuid().safeParse(id).success)throw new HttpException('Invalid cash-flow category.',400);const client=await this.db.pool.connect();try{await client.query('BEGIN');const line=(await client.query('SELECT l.id FROM finance_journal_lines l JOIN finance_cash_accounts c ON c.account_id=l.account_id WHERE l.id=$1 FOR UPDATE OF l',[id])).rows[0];if(!line)throw new HttpException('Cash journal line not found.',404);await client.query('INSERT INTO finance_cash_flow_lines(line_id,activity,updated_by) VALUES($1,$2,$3) ON CONFLICT(line_id) DO UPDATE SET activity=$2,updated_by=$3,updated_at=now()',[id,p.data.activity,actor.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_cash_flow_classified']);await client.query('COMMIT');return{ok:true}}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
 @Get('bank-credits') async bankCredits(@Req() req:Request){await this.actor(req);const r=await this.db.pool.query('SELECT id,reference,amount,received_on AS "receivedOn" FROM finance_bank_credits ORDER BY received_on DESC,created_at DESC LIMIT 2000');return{items:r.rows};}
 @Post('bank-credits') async addBankCredit(@Req() req:Request,@Body() body:unknown){const actor=await this.actor(req);const p=z.object({reference:z.string().trim().min(1).max(160),amount:z.number().int().positive().max(1000000000000),receivedOn:z.iso.date()}).strict().safeParse(body);if(!p.success)throw new HttpException('Enter a bank credit reference, amount and date.',400);const client=await this.db.pool.connect();try{const id=randomUUID();await client.query('BEGIN');await client.query('INSERT INTO finance_bank_credits(id,reference,amount,received_on,created_by) VALUES($1,$2,$3,$4,$5)',[id,p.data.reference,p.data.amount,p.data.receivedOn,actor.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_bank_credit_recorded']);await client.query('COMMIT');return{id}}catch(e:any){await client.query('ROLLBACK');if(e.code==='23505')throw new HttpException('This bank reference is already recorded.',409);throw e}finally{client.release()}}
 @Get('ledger') async ledger(@Req() req:Request) {
  await this.actor(req);
  const result=await this.db.pool.query(`SELECT j.id,j.entry_date AS "entryDate",j.description,j.created_at AS "createdAt",json_agg(json_build_object('id',l.id,'accountId',a.id,'code',a.code,'name',a.name,'debit',l.debit,'credit',l.credit,'activity',(SELECT activity FROM finance_cash_flow_lines c WHERE c.line_id=l.id)) ORDER BY a.code) AS lines FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id JOIN finance_accounts a ON a.id=l.account_id GROUP BY j.id ORDER BY j.entry_date DESC,j.created_at DESC LIMIT 1000`);
  return {items:result.rows};
 }
 @Post('ledger') async postJournal(@Req() req:Request,@Body() body:unknown) {
  const actor=await this.actor(req);const money=z.number().int().min(0).max(1000000000000);
  const parsed=z.object({entryDate:z.iso.date(),description:z.string().trim().min(1).max(300),lines:z.array(z.object({accountId:z.uuid(),debit:money,credit:money}).strict()).min(2).max(50)}).strict().safeParse(body);
  if(!parsed.success)throw new HttpException('Enter valid journal details.',400);
  const {entryDate,description,lines}=parsed.data;
  if(new Set(lines.map(l=>l.accountId)).size<2||lines.some(l=>(l.debit>0)===(l.credit>0))||lines.reduce((sum,l)=>sum+l.debit,0)!==lines.reduce((sum,l)=>sum+l.credit,0))throw new HttpException('Use at least two accounts, enter a debit or credit on each line, and balance the journal.',400);
  const client=await this.db.pool.connect(),id=randomUUID();
  try {await client.query('BEGIN');const accounts=await client.query('SELECT id FROM finance_accounts WHERE id=ANY($1::uuid[])',[lines.map(l=>l.accountId)]);if(accounts.rowCount!==new Set(lines.map(l=>l.accountId)).size)throw new HttpException('Account not found.',400);await client.query('INSERT INTO finance_journals(id,entry_date,description,created_by) VALUES($1,$2,$3,$4)',[id,entryDate,description,actor.id]);for(const line of lines)await client.query('INSERT INTO finance_journal_lines(id,journal_id,account_id,debit,credit) VALUES($1,$2,$3,$4,$5)',[randomUUID(),id,line.accountId,line.debit,line.credit]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'finance_journal_posted']);await client.query('COMMIT');return{id};}catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
 }
 @Get('trial-balance') async trialBalance(@Req() req:Request) {
  await this.actor(req);
  const result=await this.db.pool.query(`SELECT a.id,a.code,a.name,a.account_type AS "accountType",GREATEST(COALESCE(SUM(l.debit-l.credit),0),0)::text AS debit,GREATEST(COALESCE(SUM(l.credit-l.debit),0),0)::text AS credit FROM finance_accounts a LEFT JOIN finance_journal_lines l ON l.account_id=a.id GROUP BY a.id ORDER BY a.code`);
  return {items:result.rows};
 }
 @Get('income-trend') async incomeTrend(@Req() req:Request) {
  await this.actor(req);
  const result=await this.db.pool.query(`WITH months AS (SELECT generate_series(date_trunc('month',now() AT TIME ZONE 'Africa/Kampala') - interval '5 months',date_trunc('month',now() AT TIME ZONE 'Africa/Kampala'),interval '1 month')::date AS month) SELECT to_char(m.month,'YYYY-MM') AS month,COALESCE(SUM(l.credit-l.debit),0)::text AS amount FROM months m LEFT JOIN finance_journals j ON j.entry_date>=m.month AND j.entry_date<(m.month+interval '1 month') LEFT JOIN finance_journal_lines l ON l.journal_id=j.id AND l.account_id IN (SELECT id FROM finance_accounts WHERE account_type='income') GROUP BY m.month ORDER BY m.month`);
  return {items:result.rows};
 }
}
