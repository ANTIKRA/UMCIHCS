import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { PaymentController } from '../src/payments.js';

test('payment refresh enforces roles and verifies the provider reference', async () => {
 const id='f0a7ce3e-349a-42cc-ae08-75de7ac53f80'; let status='pending';
 const db={pool:{query:async()=>({rows:[{tx_ref:'share-test',status}]})}}; let roles=['membership_admin'];
 const controller=new PaymentController(db as never,{actor:async()=>({roles})} as never);
 const originalFetch=globalThis.fetch,originalEnv={...process.env};
 process.env.FLW_SECRET_KEY='key';process.env.FLW_WEBHOOK_HASH='hash';process.env.FRONTEND_ORIGIN='https://example.test';
 let providerRef='wrong';globalThis.fetch=async()=>Response.json({status:'success',data:{id:12345,tx_ref:providerRef}});
 try {await assert.rejects(controller.refreshPayment({cookies:{}} as never,id),(e: any) => e.getStatus() === 403);roles=['financial_admin'];await assert.rejects(controller.refreshPayment({cookies:{}} as never,id),(e: any) => e.getStatus() === 400);providerRef='share-test';controller.webhook=async(signature,body)=>{assert.equal(signature,'hash');assert.deepEqual(body,{event:'charge.completed',data:{id:12345,tx_ref:'share-test'}});status='paid';return{ok:true}};assert.deepEqual(await controller.refreshPayment({cookies:{}} as never,id),{status:'paid'});}finally{globalThis.fetch=originalFetch;process.env=originalEnv;}
});
