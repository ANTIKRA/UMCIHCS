import 'reflect-metadata';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { DraftController } from '../src/drafts.js';

test('incomplete applications require contact details and restrict administrator access',async()=>{
 const queries:{sql:string;values:unknown[]}[]=[];
 const db={pool:{query:async(sql:string,values:unknown[]=[])=>{queries.push({sql,values});return{rows:[]};}}};
 const auth={actor:async(token:string)=>token==='admin'?{role:'membership_admin',roles:['membership_admin']}:token==='content'?{role:'content_admin',roles:['content_admin']}:null};
 const controller=new DraftController(db as never,auth as never);
 const id='00000000-0000-4000-8000-000000000001';
 await assert.rejects(controller.save({id,name:'Applicant',category:'ordinary',email:'',phone:''}),{status:400});
 await controller.save({id,name:'Applicant',category:'ordinary',email:'applicant@example.com',phone:''});
 assert.equal(queries.length,1);assert.notEqual(queries[0].values[0],id);assert.match(queries[0].sql,/completed_at IS NULL/);
 await assert.rejects(controller.list({cookies:{umcihcs_admin_session:'content'}} as never),{status:403});
 await controller.list({cookies:{umcihcs_admin_session:'admin'}} as never);
});
