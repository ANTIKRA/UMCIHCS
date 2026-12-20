import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import {OfficeReceiptsController} from '../src/office-receipts.js';
test('bank verification history is restricted to finance administrators',async()=>{
 let roles=['membership_admin'],query='';const controller=new OfficeReceiptsController({pool:{query:async(sql:string)=>{query=sql;return{rows:[{status:'verified'}]}}}} as never,{actor:async()=>({id:'admin',roles})} as never),req={cookies:{}} as never;
 await assert.rejects(controller.history(req),(error:any)=>error.getStatus()===403);roles=['financial_admin'];assert.equal((await controller.history(req)).items[0].status,'verified');assert.match(query,/bank_transfer/);assert.match(query,/ORDER BY r.created_at DESC/);
});
