import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {tokenHash,verifyPassword} from '../src/password.js';
import {AdminInvitationsController} from '../src/admin-invitations.js';
const url=process.env.TEST_DATABASE_URL;
test('invitation setup preserves roles, saves details and accepts a link once',{skip:!url,timeout:30000},async()=>{
 const u=new URL(url!);assert.equal(u.hostname,'127.0.0.1');assert.equal(u.pathname,'/umcihcs_test');const pool=new Pool({connectionString:url}),owner=randomUUID(),id=randomUUID(),secret=randomBytes(32).toString('hex'),email=`${id}@example.test`;
 try{await pool.query("INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,'Inviting administrator',$2,'super_admin','test')",[owner,`${owner}@example.test`]);await pool.query("INSERT INTO admin_invitations(id,email,name,phone,roles,token_hash,invited_by,expires_at) VALUES($1,$2,'Original name','0770000000',$3,$4,$5,now()+interval '1 hour')",[id,email,['membership_admin','financial_admin'],tokenHash(secret),owner]);const controller=new AdminInvitationsController({pool} as never,{} as never);const preview=await controller.preview({token:secret});assert.equal(preview.invitedBy,'Inviting administrator');await controller.accept({token:secret,password:'a sufficiently long password',name:'Updated name',phone:'0771234567'});const row=(await pool.query('SELECT name,phone,roles,password_hash FROM administrators WHERE email=$1',[email])).rows[0];assert.equal(row.name,'Updated name');assert.equal(row.phone,'0771234567');assert.deepEqual(row.roles,['membership_admin','financial_admin']);assert.ok(await verifyPassword('a sufficiently long password',row.password_hash));await assert.rejects(controller.accept({token:secret,password:'a sufficiently long password'}),(e:any)=>e.getStatus()===400)}finally{await pool.end()}
});
