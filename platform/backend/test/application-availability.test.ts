import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MembershipController } from '../src/membership.js';
test('application availability controls are enforced independently', async()=>{
 let settings={application_intake_open:true,online_applications_enabled:false,admin_applications_enabled:true,application_tracking_enabled:false};
 const db:any={pool:{query:async()=>({rows:[settings]})}}, auth:any={};
 const controller=new MembershipController(db,auth);
 await assert.rejects(()=>controller.createApplication({},[],'self'),(e:any)=>e.getStatus()===503);
 await assert.rejects(()=>controller.createApplication({},[],'admin'),(e:any)=>e.getStatus()===400);
 settings={...settings,online_applications_enabled:true,admin_applications_enabled:false};
 await assert.rejects(()=>controller.createApplication({},[],'admin'),(e:any)=>e.getStatus()===503);
 await assert.rejects(()=>controller.track({reference:'TEST',email:'test@example.test'}),(e:any)=>e.getStatus()===503);
});
