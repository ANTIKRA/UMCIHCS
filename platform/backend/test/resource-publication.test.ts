import 'reflect-metadata';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { randomUUID, randomBytes } from 'node:crypto';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { Pool } from 'pg';
import { AppModule } from '../src/app.js';
import { hashPassword, tokenHash } from '../src/password.js';
import { cookie } from '../src/auth.js';

const database=process.env.TEST_DATABASE_URL;
test('published resources expose their thumbnail and download; drafts do not',{skip:!database,timeout:120000},async()=>{
 const url=new URL(database!);assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/umcihcs_test');process.env.DATABASE_URL=database;
 const pool=new Pool({connectionString:database}),email=`resource-${randomUUID()}@example.test`,adminId=randomUUID(),token=randomBytes(32).toString('hex');
 await pool.query('INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5)',[adminId,'Resource editor',email,'content_admin',await hashPassword('test editor password')]);
 await pool.query("INSERT INTO sessions(token_hash,administrator_id,expires_at) VALUES($1,$2,now()+interval '1 hour')",[tokenHash(token),adminId]);
 const module=await Test.createTestingModule({imports:[AppModule]}).compile(),app=module.createNestApplication();app.use(cookieParser());await app.init();
 try{
  const server=app.getHttpServer(),session=`${cookie}=${token}`;
  const response=await request(server).post('/api/portal/resources').set('Cookie',session).field('title','Resource test').field('category','Membership').field('published','false').attach('file',Buffer.from('%PDF-1.4 resource'),'resource.pdf').attach('thumbnail',Buffer.from('89504e470d0a1a0a00000000','hex'),{filename:'cover.png',contentType:'image/png'}).expect(201);
  const id=response.body.id;await request(server).get(`/api/public/resources/${id}/thumbnail`).expect(404);await request(server).get(`/api/public/resources/${id}/download`).expect(404);
  await request(server).patch(`/api/portal/resources/${id}`).set('Cookie',session).send({published:true}).expect(200);
  const listed=await request(server).get('/api/public/resources').expect(200);assert.ok(listed.body.items.some((item:any)=>item.id===id&&item.thumbnailUrl===`/api/public/resources/${id}/thumbnail`));
  await request(server).get(`/api/public/resources/${id}/thumbnail`).expect(200).expect('Content-Type',/image\/png/).expect('Cross-Origin-Resource-Policy','cross-origin');await request(server).get(`/api/public/resources/${id}/download`).expect(200);
  await request(server).patch(`/api/portal/resources/${id}`).set('Cookie',session).send({published:false}).expect(200);await request(server).get(`/api/public/resources/${id}/thumbnail`).expect(404);
 }finally{await app.close();await pool.end();}
});
