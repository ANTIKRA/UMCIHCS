import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {FinanceReportsController} from '../src/finance-reports.js';
test('financial reports enforce roles and use the requested period',async()=>{let roles=['membership_admin'];const calls:any[]=[];const db={pool:{query:async(sql:string,args:any[])=>{calls.push({sql,args});return{rows:[{label:'Membership fees',category:'income',amount:'500000'},{label:'Operations',category:'expense',amount:'100000'}]}}}};const controller=new FinanceReportsController(db as never,{actor:async()=>({roles})} as never);const req={cookies:{}} as never;await assert.rejects(controller.report(req,'income-expenditure','2026-01-01','2026-01-31'),(e:any)=>e.getStatus()===403);roles=['financial_admin'];await assert.rejects(controller.report(req,'income-expenditure','2026-02-01','2026-01-01'),(e:any)=>e.getStatus()===400);const result=await controller.report(req,'income-expenditure','2026-01-01','2026-01-31');assert.equal(result.rows[0].amount,500000);assert.deepEqual(calls[0].args,['2026-01-01','2026-01-31',['income','expense']]);const cash=await controller.report(req,'cash-flow','2026-01-01','2026-01-31');assert.match(cash.unavailable!,/cash accounts/i)});
test('cash flow refuses unclassified lines and reports classified cash movements',async()=>{
 let missing=1;
 const db={pool:{query:async(sql:string)=>{
  if(sql.includes('FROM finance_cash_accounts'))return {rows:[{count:1}]};
  if(sql.includes('c.line_id IS NULL'))return {rows:[{count:missing}]};
  if(sql.includes("c.activity='transfer'"))return {rows:[],rowCount:0};
  if(sql.includes('AS opening'))return {rows:[{opening:'100',closing:'150'}]};
  if(sql.includes('GROUP BY c.activity'))return {rows:[{activity:'operating',amount:'50'}]};
  throw new Error('Unexpected query');
 }}};
 const controller=new FinanceReportsController(db as never,{actor:async()=>({roles:['financial_admin']})} as never), req={cookies:{}} as never;
 const incomplete=await controller.report(req,'cash-flow','2026-01-01','2026-01-31');assert.match(incomplete.unavailable!,/Classify 1/);
 missing=0;const report=await controller.report(req,'cash-flow','2026-01-01','2026-01-31');assert.deepEqual(report.rows.map((r:any)=>r.amount),[100,50,150]);
});
