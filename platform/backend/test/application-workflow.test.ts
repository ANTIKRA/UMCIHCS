import 'reflect-metadata';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { MembershipController } from '../src/membership.js';
import { OfficeReceiptsController } from '../src/office-receipts.js';
import { ApplicationUpdatesController } from '../src/application-updates.js';

const appId='a5a5a5a5-a5a5-45a5-85a5-a5a5a5a5a5a5', receiptId='b5b5b5b5-b5b5-45b5-85b5-b5b5b5b5b5b5', accountId='c5c5c5c5-c5c5-45c5-85c5-c5c5c5c5c5c5', req={cookies:{}} as never;
test('review decisions require verified payment and review to have started',async()=>{
 let application={id:appId,status:'pending',paid_at:null as string|null};const client={release(){},query:async(sql:string)=>sql.startsWith('SELECT * FROM applications')?{rows:[application]}:{rows:[],rowCount:1}};
 const controller=new MembershipController({pool:{connect:async()=>client}} as never,{actor:async()=>({roles:['membership_admin'],name:'Admin'})} as never);
 await assert.rejects(controller.update(req,appId,{status:'under_review'}),(e:any)=>e.getStatus()===409);
 application={...application,paid_at:'2026-12-20'};
 await assert.rejects(controller.update(req,appId,{status:'approved'}),(e:any)=>e.getStatus()===409);
});
test('an administrator can issue a payment link only while no bank payment awaits approval',async()=>{
 let pending=false;const statements:string[]=[];
 const client={release(){},query:async(sql:string)=>{statements.push(sql);if(sql.startsWith('SELECT id,status,paid_at'))return{rows:[{id:appId,status:'pending_payment',paid_at:null}]};if(sql.includes('FROM application_office_receipts'))return{rowCount:pending?1:0,rows:[]};return{rowCount:1,rows:[]}}};
 const controller=new MembershipController({pool:{connect:async()=>client}} as never,{actor:async()=>({roles:['membership_admin'],name:'Admin'})} as never);
 const result=await controller.paymentLink(req,appId);assert.match(result.paymentUrl,/^\/membership\/pay\?token=[a-f0-9]{64}$/);assert.ok(statements.some(sql=>sql.includes('payment_token_hash')));
 pending=true;await assert.rejects(controller.paymentLink(req,appId),(error:any)=>error.getStatus()===409);
});
test('bank receipt entry never marks an application paid and manual verification is unavailable',async()=>{
 process.env.FRONTEND_ORIGIN='https://example.test';const calls:{sql:string;args:any[]}[]=[];let roles=['membership_admin'];
 const application={id:appId,status:'pending_payment',paid_at:null,amount:540000,shares:2,reference:'A261220A1',applicant_name:'Example',email:'example@example.test',applicant_type:'individual'};
 const receipt={id:receiptId,application_id:appId,status:'pending',amount:540000,reference:'BANK-123',received_on:'2026-12-20',method:'bank_transfer'};
 const client={release(){},query:async(sql:string,args:any[]=[])=>{calls.push({sql,args});if(sql.startsWith('SELECT application_id FROM application_office_receipts'))return{rows:[receipt],rowCount:1};if(sql.startsWith('SELECT * FROM application_office_receipts'))return{rows:[receipt],rowCount:1};if(sql.startsWith('SELECT * FROM applications'))return{rows:[sql.includes('FOR UPDATE')?application:{...application,paid_at:'2026-12-20'}],rowCount:1};if(sql.includes('FROM payment_attempts'))return{rows:[],rowCount:0};if(sql.includes('SELECT id FROM finance_accounts'))return{rows:[{id:accountId}],rowCount:1};return{rows:[{id:'journal'}],rowCount:1}}};
 const controller=new OfficeReceiptsController({pool:{connect:async()=>client}} as never,{actor:async()=>({id:'admin',name:'Admin',roles})} as never);
 await assert.rejects(controller.record(req,appId,{reference:'MOBILE-123',amount:540000,method:'mobile_money',receivedOn:'2026-12-20'}),(e:any)=>e.getStatus()===400);
 await controller.record(req,appId,{reference:'BANK-123',amount:540000,method:'bank_transfer',receivedOn:'2026-12-20'});
 assert.equal(calls.some(c=>c.sql.includes("SET status='pending',paid_at")),false);
 await assert.rejects(controller.verify(req),(e:any)=>e.getStatus()===403);
 roles=['financial_admin'];await assert.rejects(controller.verify(req),(e:any)=>e.getStatus()===503);
 assert.equal(calls.some(c=>c.sql.includes("SET status='pending',paid_at")),false);
 assert.equal(calls.some(c=>c.sql.includes('INSERT INTO finance_journal_lines')),false);
});
test('information requests use an expiring one-time link and update the same application',async()=>{
 process.env.FRONTEND_ORIGIN='https://example.test';let used=false,link='',storedHash='',status='under_review';const calls:string[]=[];
 const client={release(){},query:async(sql:string,args:any[]=[])=>{calls.push(sql);if(sql.startsWith('SELECT * FROM applications'))return{rows:[{id:appId,paid_at:'2026-12-20',status,reference:'A261220A1',email:'person@example.test',applicant_name:'Applicant'}]};if(sql.startsWith('INSERT INTO application_information_requests'))storedHash=args[2];if(sql.startsWith('INSERT INTO notification_outbox')&&String(args[0]).endsWith(':applicant'))link=String(args[5]);if(sql.includes("SET status='clarification_requested'"))status='clarification_requested';if(sql.startsWith('SELECT r.id,r.application_id'))return{rows:!used&&args[0]===storedHash?[{id:receiptId,application_id:appId,reference:'A261220A1',applicant_name:'Applicant',status,paid_at:'2026-12-20'}]:[]};if(sql.includes('SET used_at=now()'))used=true;if(sql.includes("SET status='pending'"))status='pending';return{rows:[],rowCount:1}}};
 const controller=new ApplicationUpdatesController({pool:{connect:async()=>client}} as never,{actor:async()=>({id:'admin',name:'Admin',roles:['membership_admin']})} as never);
 await controller.requestInformation(req,appId,{body:'Please provide your supporting letter.'});const token=new URL(link).hash.slice(1);assert.equal(token.length,64);
 await controller.respond({token,message:'Here is the information.'},[]);assert.equal(status,'pending');assert.ok(calls.some(sql=>sql.includes('INSERT INTO application_events')));
 await assert.rejects(controller.respond({token,message:'Second response'},[]),(e:any)=>e.getStatus()===404);
});
