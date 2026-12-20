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
test('finance expenditure enforces access and stores validated records with audit events', {skip:!database,timeout:30000}, async()=>{
 const url=new URL(database!);assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/umcihcs_test');process.env.DATABASE_URL=database;
 const pool=new Pool({connectionString:database});const id=randomUUID(),email=`finance-${id}@example.com`,contentId=randomUUID(),contentEmail=`content-${contentId}@example.com`;
 await pool.query('INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5),($6,$7,$8,$9,$10)',[id,'Finance',email,'financial_admin',await hashPassword('test finance password'),contentId,'Content',contentEmail,'content_admin',await hashPassword('test content password')]);
 const module=await Test.createTestingModule({imports:[AppModule]}).compile();const app=module.createNestApplication();app.use(cookieParser());await app.init();const server=app.getHttpServer();
 try {
  const payload={description:'Test expense',category:'Operations',payee:'Example supplier',amount:10000,incurredOn:'2026-12-12'};
  await request(server).post('/api/portal/finance/expenditure').send(payload).expect(401);
  const content=await request(server).post('/api/portal/session').send({email:contentEmail,password:'test content password'}).expect(200);
  await request(server).post('/api/portal/finance/expenditure').set('Cookie',content.headers['set-cookie']).send(payload).expect(403);
  const login=await request(server).post('/api/portal/session').send({email,password:'test finance password'}).expect(200);const session=login.headers['set-cookie'];
  await request(server).post('/api/portal/finance/expenditure').set('Cookie',session).send({...payload,amount:-1}).expect(400);
  const created=await request(server).post('/api/portal/finance/expenditure').set('Cookie',session).send(payload).expect(201);
  const list=await request(server).get('/api/portal/finance/expenditure').set('Cookie',session).expect(200);
  assert.ok(list.body.items.some((item:any)=>item.id===created.body.id&&Number(item.amount)===10000));
  const expenseJournal=await pool.query("SELECT SUM(l.debit)::int AS debit,SUM(l.credit)::int AS credit FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id WHERE j.source_type='expenditure' AND j.source_id=$1",[created.body.id]);assert.equal(expenseJournal.rows[0].debit,10000);assert.equal(expenseJournal.rows[0].credit,10000);
  const audit=await pool.query("SELECT id FROM audit_events WHERE actor_id=$1 AND action='finance_expenditure_recorded'",[id]);assert.equal(audit.rowCount,1);
  const suffix=id.slice(0,8);
  await request(server).get('/api/portal/finance/ledger').set('Cookie',content.headers['set-cookie']).expect(403);
  const asset=await request(server).post('/api/portal/finance/accounts').set('Cookie',session).send({code:`A-${suffix}`,name:'Cash',accountType:'asset'}).expect(201);
  const income=await request(server).post('/api/portal/finance/accounts').set('Cookie',session).send({code:`I-${suffix}`,name:'Income',accountType:'income'}).expect(201);
  const recordedIncome={source:'Grants',payer:'Example donor',description:'Research grant',amount:12000,receivedOn:'2026-12-12',receivingAccountId:asset.body.id};
  await request(server).post('/api/portal/finance/income').set('Cookie',session).send({...recordedIncome,source:'Unknown'}).expect(400);
  await request(server).post('/api/portal/finance/income').set('Cookie',session).send({...recordedIncome,receivingAccountId:income.body.id}).expect(400);
  const receipt=await request(server).post('/api/portal/finance/income').set('Cookie',session).send(recordedIncome).expect(201);
  const receiptJournal=await pool.query("SELECT SUM(l.debit)::int AS debit,SUM(l.credit)::int AS credit FROM finance_journals j JOIN finance_journal_lines l ON l.journal_id=j.id WHERE j.source_type='income' AND j.source_id=$1",[receipt.body.id]);assert.equal(receiptJournal.rows[0].debit,12000);assert.equal(receiptJournal.rows[0].credit,12000);
  const journal={entryDate:'2026-12-12',description:'Test income',lines:[{accountId:asset.body.id,debit:10000,credit:0},{accountId:income.body.id,debit:0,credit:10000}]};
  await request(server).post('/api/portal/finance/ledger').set('Cookie',session).send({...journal,lines:[journal.lines[0],{...journal.lines[1],credit:9000}]}).expect(400);
  await request(server).post('/api/portal/finance/ledger').set('Cookie',session).send({...journal,lines:[journal.lines[0],{...journal.lines[1],accountId:asset.body.id}]}).expect(400);
  const posted=await request(server).post('/api/portal/finance/ledger').set('Cookie',session).send(journal).expect(201);
  const ledger=await request(server).get('/api/portal/finance/ledger').set('Cookie',session).expect(200);assert.ok(ledger.body.items.some((item:any)=>item.id===posted.body.id));
  const trial=await request(server).get('/api/portal/finance/trial-balance').set('Cookie',session).expect(200);assert.equal(trial.body.items.find((item:any)=>item.id===asset.body.id).debit,'22000');assert.equal(trial.body.items.find((item:any)=>item.id===income.body.id).credit,'10000');
  const trend=await request(server).get('/api/portal/finance/income-trend').set('Cookie',session).expect(200);assert.equal(trend.body.items.length,6);
 } finally {await app.close();await pool.end();}
});
