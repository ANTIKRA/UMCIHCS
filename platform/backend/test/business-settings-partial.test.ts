import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessSettingsController } from '../src/business-settings.js';
test('updating share limits does not overwrite application availability',async()=>{
 const calls:{sql:string;params?:unknown[]}[]=[];
 const client={query:async(sql:string,params?:unknown[])=>{calls.push({sql,params});return {rows:[],rowCount:1}},release(){}};
 const db:any={pool:{connect:async()=>client}},auth:any={actor:async()=>({id:'00000000-0000-4000-8000-000000000001',roles:['super_admin']})};
 const controller=new BusinessSettingsController(db,auth);await controller.update({cookies:{}} as any,{maxSharesPerOrder:12});
 const update=calls.find(call=>call.sql.startsWith('UPDATE system_settings'))!;
 assert.deepEqual(update.params,[null,12,null,null,null,null,null]);assert.match(update.sql,/application_intake_open=COALESCE/);
 await assert.rejects(()=>controller.update({cookies:{}} as any,{}),(e:any)=>e.getStatus()===400);
});
