import test from 'node:test';
import assert from 'node:assert/strict';
import 'reflect-metadata';
import { ShareOrderController } from '../src/share-orders.js';

const memberId='11111111-1111-4111-8111-111111111111';
const request={cookies:{}} as never;
test('share settings require an authorized administrator and expose the configured limit',async()=>{
 let roles=['content_admin'];
 const auth={actor:async()=>({id:memberId,roles})};
 const db={pool:{query:async()=>({rows:[{maxSharesPerOrder:42}]})}};
 const controller=new ShareOrderController(db as never,auth as never);
 await assert.rejects(controller.config(request),(error:any)=>error.getStatus()===403);
 roles=['membership_admin'];assert.deepEqual(await controller.config(request),{unitPrice:20000,maxSharesPerOrder:42});
});
test('a pending share purchase blocks a duplicate without changing ownership',async()=>{
 const calls:string[]=[];
 const client={query:async(sql:string)=>{calls.push(sql);if(sql.includes('max_shares_per_order'))return{rows:[{max_shares_per_order:100}]};if(sql.includes('FROM members'))return{rows:[{id:memberId}]};if(sql.includes('SELECT id FROM share_orders'))return{rowCount:1,rows:[{id:'pending'}]};return{rows:[],rowCount:0}},release:()=>{}};
 const controller=new ShareOrderController({pool:{connect:async()=>client}} as never,{actor:async()=>({id:memberId,roles:['membership_admin']})} as never);
 await assert.rejects(controller.create(request,{memberId,quantity:2}),(error:any)=>error.getStatus()===409);
 assert.ok(calls.includes('ROLLBACK'));assert.ok(!calls.some(sql=>sql.includes('INSERT INTO share_orders')));
});
test('member payment history is role protected and scoped to the requested member',async()=>{
 let roles=['viewer'],parameters:unknown[]=[];
 const auth={actor:async()=>({id:memberId,roles})};
 const db={pool:{query:async(_sql:string,values:unknown[])=>{parameters=values;return{rows:[{id:'payment',quantity:2,status:'pending'}]}}}};
 const controller=new ShareOrderController(db as never,auth as never);
 await assert.rejects(controller.memberPayments(request,memberId),(error:any)=>error.getStatus()===403);
 roles=['membership_admin'];assert.equal((await controller.memberPayments(request,memberId)).items.length,1);assert.deepEqual(parameters,[memberId]);
 await assert.rejects(controller.memberPayments(request,'invalid'),(error:any)=>error.getStatus()===404);
});
