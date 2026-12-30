import 'reflect-metadata';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {Test} from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import {Pool} from 'pg';
import {AppModule} from '../src/app.js';
import {tokenHash} from '../src/password.js';
import {cookie} from '../src/auth.js';
const database=process.env.TEST_DATABASE_URL;
test('comments and replies remain private until approved for their article',{skip:!database,timeout:120000},async()=>{const u=new URL(database!);assert.equal(u.hostname,'127.0.0.1');assert.equal(u.pathname,'/umcihcs_test');process.env.DATABASE_URL=database;process.env.FRONTEND_ORIGIN='https://example.test';const pool=new Pool({connectionString:database}),admin=randomUUID(),article=randomUUID(),token=randomBytes(32).toString('hex');await pool.query('INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5)',[admin,'Content editor',`editor-${admin}@example.test`,'content_admin','unused']);await pool.query("INSERT INTO sessions(token_hash,administrator_id,expires_at) VALUES($1,$2,now()+interval '1 hour')",[tokenHash(token),admin]);await pool.query('INSERT INTO website_articles(id,title,summary,body,published,created_by) VALUES($1,$2,$3,$4,true,$5)',[article,'Test article','','Test text',admin]);const module=await Test.createTestingModule({imports:[AppModule]}).compile(),app=module.createNestApplication();app.use(cookieParser());await app.init();const server=app.getHttpServer(),session=`${cookie}=${token}`,base=`/api/public/engagement/article/${article}`;
 try{await request(server).post(`${base}/comments`).send({author:'Reader',email:'reader@example.test',body:'First comment'}).expect(201);let listed=await request(server).get(base).expect(200);assert.equal(listed.body.comments.length,0);const parent=(await pool.query('SELECT id FROM website_comments WHERE content_id=$1',[article])).rows[0].id;await request(server).patch(`/api/portal/comments/${parent}`).set('Cookie',session).send({status:'approved'}).expect(200);listed=await request(server).get(base).expect(200);assert.equal(listed.body.comments.length,1);assert.equal(listed.body.comments[0].email,undefined);await request(server).post(`${base}/comments`).send({author:'Reply author',email:'reply@example.test',body:'A reply',parentId:parent}).expect(201);listed=await request(server).get(base).expect(200);assert.equal(listed.body.comments.length,1);const child=(await pool.query('SELECT id FROM website_comments WHERE parent_id=$1',[parent])).rows[0].id;await request(server).patch(`/api/portal/comments/${child}`).set('Cookie',session).send({status:'approved'}).expect(200);listed=await request(server).get(base).expect(200);assert.equal(listed.body.comments.find((x:any)=>x.id===child).parentId,parent);assert.ok(listed.body.comments.every((x:any)=>x.email===undefined));}finally{await app.close();await pool.end()}
});
