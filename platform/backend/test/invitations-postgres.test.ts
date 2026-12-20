import 'reflect-metadata';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { Pool } from 'pg';
import { AppModule } from '../src/app.js';
import { hashPassword } from '../src/password.js';

const database=process.env.TEST_DATABASE_URL;
test('invitations are single use and multiple roles enforce their combined permissions',{skip:!database,timeout:30000},async()=>{
 const url=new URL(database!);assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/umcihcs_test');process.env.DATABASE_URL=database;process.env.RESEND_API_KEY='test';process.env.MAIL_FROM='test@example.test';process.env.ADMIN_ORIGIN='https://admin.example.test';
 const pool=new Pool({connectionString:database}),id=randomUUID(),email=`owner-${id}@example.test`,invited=`invite-${id}@example.test`;
 await pool.query('INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5)',[id,'Owner',email,'super_admin',await hashPassword('test owner password')]);
 const module=await Test.createTestingModule({imports:[AppModule]}).compile();const app=module.createNestApplication();app.use(cookieParser());await app.init();const server=app.getHttpServer(),originalFetch=globalThis.fetch;let token='';
 globalThis.fetch=async(_input,init)=>{const payload=JSON.parse(String(init?.body));token=new URL(payload.text.match(/https:\/\/\S+/)[0]).hash.slice(1);return Response.json({id:'test-mail'});};
 try{
  const owner=await request(server).post('/api/portal/session').send({email,password:'test owner password'}).expect(200),cookie=owner.headers['set-cookie'];
  await request(server).post('/api/portal/administrators/invitations').send({name:'Invited',email:invited,phone:'',roles:['membership_admin','financial_admin']}).expect(401);
  const sent=await request(server).post('/api/portal/administrators/invitations').set('Cookie',cookie).send({name:'Invited',email:invited,phone:'',roles:['membership_admin','financial_admin']}).expect(201);assert.equal(sent.body.sent,true);assert.match(token,/^[a-f0-9]{64}$/);
  const firstToken=token;
  await request(server).post('/api/portal/administrators/invitations').set('Cookie',cookie).send({name:'Expired',email:`expired-${id}@example.test`,phone:'',roles:['content_admin']}).expect(201);
  await pool.query("UPDATE admin_invitations SET expires_at=now()-interval '1 minute' WHERE email=$1",[`expired-${id}@example.test`]);
  await request(server).post('/api/public/admin-invitations/preview').send({token}).expect(400);
  token=firstToken;
  const preview=await request(server).post('/api/public/admin-invitations/preview').send({token}).expect(201);assert.deepEqual(preview.body.roles,['membership_admin','financial_admin']);
  await request(server).post('/api/public/admin-invitations/accept').send({token,password:'a very secure password'}).expect(201);
  await request(server).post('/api/public/admin-invitations/accept').send({token,password:'a very secure password'}).expect(400);
  const login=await request(server).post('/api/portal/session').send({email:invited,password:'a very secure password'}).expect(200),session=login.headers['set-cookie'];
  await request(server).get('/api/portal/application-drafts').set('Cookie',session).expect(200);
  await request(server).get('/api/portal/finance/expenditure').set('Cookie',session).expect(200);
  await request(server).get('/api/portal/administrators').set('Cookie',session).expect(403);
  const admin=(await pool.query('SELECT id FROM administrators WHERE email=$1',[invited])).rows[0];
  await request(server).patch(`/api/portal/administrators/${admin.id}`).set('Cookie',cookie).send({roles:['membership_admin']}).expect(200);await request(server).get('/api/portal/session').set('Cookie',session).expect(401);
  const relogin=await request(server).post('/api/portal/session').send({email:invited,password:'a very secure password'}).expect(200);await request(server).get('/api/portal/finance/expenditure').set('Cookie',relogin.headers['set-cookie']).expect(403);
  await request(server).patch(`/api/portal/administrators/${admin.id}`).set('Cookie',cookie).send({active:false}).expect(200);await request(server).get('/api/portal/session').set('Cookie',relogin.headers['set-cookie']).expect(401);
 }finally{globalThis.fetch=originalFetch;await app.close();await pool.end();}
});
