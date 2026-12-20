import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { ResourceController } from '../src/resources.js';

test('resource edit requires the right role, validates files and records an audit event', async()=>{
 let roles=['membership_admin'];const queries:{sql:string,args?:unknown[]}[]=[];
 const client={query:async(sql:string,args?:unknown[])=>{queries.push({sql,args});return {rowCount:1,rows:[]}},release(){}};
 const controller=new ResourceController({pool:{connect:async()=>client}} as never,{actor:async()=>({id:'admin',roles})} as never);
 const req={cookies:{}} as never,id='a5a5a5a5-a5a5-45a5-85a5-a5a5a5a5a5a5',data={title:'Updated resource',category:'Membership',description:'Description',published:'true'};
 await assert.rejects(controller.edit(req,id,data,{}),(e:any)=>e.getStatus()===403);
 roles=['content_admin'];
 await assert.rejects(controller.edit(req,id,data,{file:[{buffer:Buffer.from('not a PDF'),size:9,mimetype:'application/pdf',originalname:'x.pdf'}]}),(e:any)=>e.getStatus()===400);
 assert.deepEqual(await controller.edit(req,id,data,{}),{ok:true});
 assert.ok(queries.some(q=>q.sql.includes('UPDATE resources')));
 assert.ok(queries.some(q=>q.sql.includes('audit_events')));
});
