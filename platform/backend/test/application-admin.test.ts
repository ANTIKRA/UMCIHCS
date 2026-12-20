import 'reflect-metadata';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { MembershipController } from '../src/membership.js';

test('administrator applications require access and use the admin sequence', async () => {
  process.env.FRONTEND_ORIGIN='https://example.test';
  const operations: {sql:string; values:unknown[]}[] = [];
  const client = {query:async(sql:string, values:unknown[] = []) => {
    operations.push({sql,values});
    if(sql.includes('INSERT INTO application_sequences'))return {rows:[{date:'261212',last_number:1}]};if(sql.startsWith('SELECT * FROM applications'))return {rows:[{id:values[0],reference:'B261212A1',applicant_type:'individual',applicant_name:'Test Applicant',email:'person@example.com',phone:'+256700000000',amount:540000,shares:2,submitted_at:new Date()}]};return {rows:[]};
  },release:()=>{}};
  const database = {pool:{connect:async()=>client,query:async()=>({rows:[{application_intake_open:true,ordinary_membership_fee:500000,business_membership_fee:500000}]})}};
  const auth = {actor:async(token:string)=>token === 'allowed' ? {name:'Test administrator',role:'membership_admin',roles:['membership_admin']} : null};
  const controller = new MembershipController(database as never,auth as never);
  const body = {date_received:'2026-12-20',membership_category:'ordinary',full_name:'Test Applicant',district_city:'Kampala',phone_primary:'+256700000000',email:'person@example.com',shares:'2',declaration_accurate:'on',declaration_review:'on',policy_acknowledged:'on',policy_version:'2026-12-03'};
  const files = [
    {fieldname:'signed_form',originalname:'form.pdf',mimetype:'application/pdf',buffer:Buffer.from('%PDF-1.4'),size:8},
    {fieldname:'identity',originalname:'id.pdf',mimetype:'application/pdf',buffer:Buffer.from('%PDF-1.4'),size:8},
    {fieldname:'portrait',originalname:'photo.jpg',mimetype:'image/jpeg',buffer:Buffer.from([255,216,255]),size:3},
  ];
  await assert.rejects(controller.createForApplicant({cookies:{}} as never,body,files), {status:401});
  const result=await controller.createForApplicant({cookies:{umcihcs_admin_session:'allowed'}} as never,body,files);
  assert.equal(result.reference,'B261212A1');
  assert.deepEqual(operations.find(x=>x.sql.includes('application_sequences'))?.values,['admin']);
  const inserted=operations.find(x=>x.sql.includes('INSERT INTO applications'))!;
  assert.equal(inserted.values[11],'admin');
  assert.equal(JSON.parse(String(inserted.values[7])).policy_acknowledged_by,'Test administrator');
});
