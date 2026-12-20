import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {ShareOrderController} from '../src/share-orders.js';
import {PaymentController} from '../src/payments.js';
import {FinanceController} from '../src/finance.js';
import {FinanceOverviewController} from '../src/finance-overview.js';
const url=process.env.TEST_DATABASE_URL;
test('verified share purchase and finance overview use real ledger data',{skip:!url,timeout:60000},async()=>{
 const parsed=new URL(url!);assert.equal(parsed.hostname,'127.0.0.1');assert.equal(parsed.pathname,'/umcihcs_test');
 const pool=new Pool({connectionString:url}),actorId=randomUUID(),memberId=randomUUID(),accountId=randomUUID(),request={cookies:{}} as never,auth={actor:async()=>({id:actorId,roles:['super_admin']})},db={pool},originalFetch=globalThis.fetch,originalEnv={...process.env};let ref='';
 try{
  await pool.query("INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,'Test admin',$2,'super_admin','test')",[actorId,`${actorId}@example.test`]);
  await pool.query("INSERT INTO members(id,member_number,member_type,display_name,email,phone,status) VALUES($1,$2,'individual','Test member','member@example.test','0700000000','active')",[memberId,`TEST-${memberId}`]);
  await pool.query("INSERT INTO finance_accounts(id,code,name,account_type,created_by) VALUES($1,$2,'Test bank','asset',$3)",[accountId,`T-${accountId.slice(0,8)}`,actorId]);
  process.env.FLW_SECRET_KEY='isolated-test';process.env.FLW_WEBHOOK_HASH='isolated-hash';process.env.FRONTEND_ORIGIN='http://localhost:3000';process.env.API_PUBLIC_ORIGIN='https://example.test';process.env.SHARE_PAYMENTS_ENABLED='true';
  globalThis.fetch=async(input,init)=>{const path=String(input);if(path.endsWith('/payments')){ref=JSON.parse(String(init?.body)).tx_ref;return Response.json({status:'success',data:{link:'https://checkout.flutterwave.com/v3/hosted/pay/test'}})}if(path.endsWith('/transactions/123456/verify'))return Response.json({status:'success',data:{id:123456,tx_ref:ref,status:'successful',amount:40000,currency:'UGX'}});if(path.endsWith('/balances/UGX'))return Response.json({status:'success',data:{available_balance:12345}});throw new Error('Unexpected external request')};
  const shares=new ShareOrderController(db as never,auth as never),payments=new PaymentController(db as never,auth as never),finance=new FinanceController(db as never,auth as never),overview=new FinanceOverviewController(db as never,auth as never);
  const order=await shares.create(request,{memberId,quantity:2});await assert.rejects(shares.create(request,{memberId,quantity:1}),(e:any)=>e.getStatus()===409);assert.equal((await shares.memberPayments(request,memberId)).items[0].status,'pending');await payments.shareCheckout(request,order.id);assert.equal((await pool.query('SELECT status FROM share_orders WHERE id=$1',[order.id])).rows[0].status,'pending');
  await payments.webhook('isolated-hash',{event:'charge.completed',data:{id:123456,tx_ref:ref}});await payments.webhook('isolated-hash',{event:'charge.completed',data:{id:123456,tx_ref:ref}});assert.equal((await shares.memberPayments(request,memberId)).items[0].status,'paid');
  const ledger=await pool.query("SELECT sum(l.debit)::bigint AS debit,sum(l.credit)::bigint AS credit FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id WHERE j.source_type='share_payment' AND j.source_id=$1",[order.id]);assert.equal(Number(ledger.rows[0].debit),40000);assert.equal(Number(ledger.rows[0].credit),40000);
  await finance.recordIncome(request,{source:'Donations',payer:'Test payer',description:'Test donation',amount:100000,receivedOn:'2024-02-15',receivingAccountId:accountId});await finance.create(request,{description:'Test expense',category:'Operations',payee:'Test supplier',amount:30000,incurredOn:'2024-02-15'});
  const view=await overview.overview(request,'2024-02-01','2024-02-29');assert.equal(view.income,100000);assert.equal(view.expenditure,30000);assert.equal(view.flutterwaveBalance,12345);assert.equal(view.bankBalance,null);assert.ok(view.breakdown.some((r:any)=>r.name==='Donations'&&r.amount===100000));assert.ok(view.breakdown.some((r:any)=>r.name==='Operations'&&r.amount===30000));
 }finally{globalThis.fetch=originalFetch;process.env=originalEnv;await pool.end()}
});
