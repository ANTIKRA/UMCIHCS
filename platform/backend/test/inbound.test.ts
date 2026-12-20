import 'reflect-metadata';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Webhook } from 'svix';
import { InboundController } from '../src/inbound.js';

test('inbound webhook verifies signatures, matches applicants and ignores duplicate events', async () => {
 const secret='whsec_'+Buffer.alloc(32,4).toString('base64');
 const emailId='00000000-0000-4000-8000-000000000001', applicationId='00000000-0000-4000-8000-000000000002';
 const payload=JSON.stringify({type:'email.received',data:{email_id:emailId}}),timestamp=new Date(),id='msg_test_inbound';
 const signature=new Webhook(secret).sign(id,timestamp,payload);
 const headers:Record<string,string>={'svix-id':id,'svix-timestamp':String(Math.floor(timestamp.getTime()/1000)),'svix-signature':signature};
 const req={rawBody:Buffer.from(payload),header:(key:string)=>headers[key],cookies:{}};
 const calls:{sql:string,values:unknown[]}[]=[];let saved=false;
 const pool={query:async(sql:string,values:unknown[]=[])=>{calls.push({sql,values});if(sql.includes('SELECT id FROM inbound_emails'))return{rowCount:saved?1:0,rows:[]};if(sql.includes('SELECT id FROM applications'))return{rowCount:1,rows:[{id:applicationId}]};if(sql.includes('INSERT INTO inbound_emails'))saved=true;return{rowCount:0,rows:[]};}};
 const controller=new InboundController({pool} as never,{actor:async()=>null} as never);
 const originalFetch=globalThis.fetch,oldKey=process.env.RESEND_INBOUND_API_KEY,oldSecret=process.env.RESEND_INBOUND_WEBHOOK_SECRET;
 process.env.RESEND_INBOUND_API_KEY='test';process.env.RESEND_INBOUND_WEBHOOK_SECRET=secret;
 globalThis.fetch=async()=>Response.json({id:emailId,from:'Person <person@example.com>',to:['info@umcihcs.org'],subject:'Re: UMCIHCS application A261212A1',text:'Here is the information.',attachments:[]});
 try {
  headers['svix-signature']='v1,invalid';await assert.rejects(controller.receive(req as never),{status:401});
  headers['svix-signature']=signature;await controller.receive(req as never);await controller.receive(req as never);
  const insert=calls.filter(call=>call.sql.includes('INSERT INTO inbound_emails'));assert.equal(insert.length,1);assert.equal(insert[0].values[2],applicationId);assert.equal(insert[0].values[3],'person@example.com');
  await assert.rejects(controller.list(req as never),{status:401});
 } finally {globalThis.fetch=originalFetch;if(oldKey===undefined)delete process.env.RESEND_INBOUND_API_KEY;else process.env.RESEND_INBOUND_API_KEY=oldKey;if(oldSecret===undefined)delete process.env.RESEND_INBOUND_WEBHOOK_SECRET;else process.env.RESEND_INBOUND_WEBHOOK_SECRET=oldSecret;}
});

test('inbound inquiry replies match reference and sender',async()=>{const secret='whsec_'+Buffer.alloc(32,5).toString('base64'),emailId='00000000-0000-4000-8000-000000000001',enquiryId='f0a7ce3e-349a-42cc-ae08-75de7ac53f80';const payload=JSON.stringify({type:'email.received',data:{email_id:emailId}}),now=new Date(),id='msg_inquiry';const headers:Record<string,string>={'svix-id':id,'svix-timestamp':String(Math.floor(now.getTime()/1000)),'svix-signature':new Webhook(secret).sign(id,now,payload)};let saved:unknown[]=[];const pool={query:async(sql:string,values:unknown[]=[])=>{if(sql.includes('SELECT id FROM inbound_emails'))return{rowCount:0,rows:[]};if(sql.includes('SELECT id FROM enquiries'))return{rows:values[1]==='person@example.com'?[{id:enquiryId}]:[]};if(sql.includes('INSERT INTO inbound_emails'))saved=values;return{rows:[]}}};const controller=new InboundController({pool} as never,{} as never),oldFetch=globalThis.fetch,oldKey=process.env.RESEND_INBOUND_API_KEY,oldSecret=process.env.RESEND_INBOUND_WEBHOOK_SECRET;process.env.RESEND_INBOUND_API_KEY='test';process.env.RESEND_INBOUND_WEBHOOK_SECRET=secret;let from='person@example.com';globalThis.fetch=async()=>Response.json({id:emailId,from,to:['info@umcihcs.org'],subject:`Re: UMCIHCS inquiry [${enquiryId}]`,text:'Reply',attachments:[]});try{await controller.receive({rawBody:Buffer.from(payload),header:(key:string)=>headers[key]} as never);assert.equal(saved[9],enquiryId);from='other@example.com';await controller.receive({rawBody:Buffer.from(payload),header:(key:string)=>headers[key]} as never);assert.equal(saved[9],null)}finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.RESEND_INBOUND_API_KEY;else process.env.RESEND_INBOUND_API_KEY=oldKey;if(oldSecret===undefined)delete process.env.RESEND_INBOUND_WEBHOOK_SECRET;else process.env.RESEND_INBOUND_WEBHOOK_SECRET=oldSecret}});
