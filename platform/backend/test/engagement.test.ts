import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EngagementController} from '../src/engagement.js';
const id='123e4567-e89b-42d3-a456-426614174000';
test('comments require published content and enter moderation',async()=>{const sql:string[]=[];const db:any={pool:{query:async(q:string)=>{sql.push(q);return q.startsWith('SELECT id FROM')?{rowCount:1,rows:[{id}]}:{rowCount:1,rows:[]}}}},auth:any={actor:async()=>null},controller=new EngagementController(db,auth);assert.deepEqual(await controller.comment('article',id,{author:'Reader',body:'A comment'}),{ok:true,status:'pending'});assert.match(sql[1],/INSERT INTO website_comments/);await assert.rejects(()=>controller.pending({cookies:{}} as any),(e:any)=>e.getStatus()===401)});
test('invalid or unpublished content is not accepted',async()=>{const db:any={pool:{query:async()=>({rowCount:0,rows:[]})}},auth:any={actor:async()=>null},controller=new EngagementController(db,auth);await assert.rejects(()=>controller.comment('article',id,{author:'Reader',body:'A comment'}),(e:any)=>e.getStatus()===404);await assert.rejects(()=>controller.list('bad',id),(e:any)=>e.getStatus()===404)});
