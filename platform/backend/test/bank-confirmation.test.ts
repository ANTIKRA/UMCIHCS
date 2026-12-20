import 'reflect-metadata';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { BankConfirmationController } from '../src/bank-confirmation.js';

test('treasurer confirmation is single use and posts the verified bank payment',async()=>{
 process.env.FRONTEND_ORIGIN='https://example.test';let used=false;const statements:string[]=[];
 const id='a5a5a5a5-a5a5-45a5-85a5-a5a5a5a5a5a5',receiptId='b5b5b5b5-b5b5-45b5-85b5-b5b5b5b5b5b5',accountId='c5c5c5c5-c5c5-45c5-85c5-c5c5c5c5c5c5';
 const application={id,status:'pending_payment',paid_at:null,amount:540000,shares:2,reference:'B261220A1',applicant_name:'Example',email:'example@example.test',applicant_type:'individual'};
 const receipt={id:receiptId,application_id:id,status:'pending',amount:540000,reference:'BANK-123',received_on:'2026-12-20'};
 const client={release(){},query:async(sql:string)=>{statements.push(sql);if(sql.startsWith('SELECT r.application_id'))return{rows:[{application_id:id}]};if(sql.startsWith('SELECT * FROM applications'))return{rows:[sql.includes('FOR UPDATE')?application:{...application,paid_at:'2026-12-20'}]};if(sql.startsWith('SELECT r.* FROM application_office_receipts'))return{rows:used?[]:[receipt]};if(sql.includes('FROM payment_attempts'))return{rowCount:0,rows:[]};if(sql.includes('FROM finance_accounts'))return{rowCount:1,rows:[{id:accountId}]};if(sql.startsWith('UPDATE bank_receipt_confirmations'))used=true;return{rowCount:1,rows:[{id:'journal'}]}}};
 const controller=new BankConfirmationController({pool:{connect:async()=>client}} as never),input={token:'a'.repeat(64),receivingAccountId:accountId,confirmed:true};
 assert.deepEqual(await controller.confirm(input),{ok:true,reference:application.reference});
 assert.ok(statements.some(sql=>sql.includes('INSERT INTO finance_journal_lines')));
 assert.ok(statements.some(sql=>sql.includes('INSERT INTO notification_outbox')));
 await assert.rejects(controller.confirm(input),(error:any)=>error.getStatus()===409);
});
