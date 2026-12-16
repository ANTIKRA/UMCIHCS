import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createHmac } from 'node:crypto';
import { signIn, actorFromToken, factorSetup, factorEnable, factorDisable } from '../src/modules/identity/infrastructure/portal-auth';
process.env.BETTER_AUTH_SECRET='a sufficiently long test signing secret';
process.env.BETTER_AUTH_URL='http://localhost';
process.env.PORTAL_SUPERADMIN_EMAIL='admin@example.test';
process.env.PORTAL_SUPERADMIN_NAME='Test Administrator';
process.env.PORTAL_SUPERADMIN_PASSWORD='a long testing password';
process.env.MFA_ENCRYPTION_KEY=Buffer.alloc(32,9).toString('base64');
process.env.RESEND_API_KEY="test";process.env.EMAIL_FROM="test@example.test";let otp="";
let data:unknown=null,version=0;
globalThis.fetch=async(_input,init)=>{const request=JSON.parse(String(init?.body));if(String(_input).includes("api.resend.com")){otp=request.text.match(/code is (\d{6})/)[1];return Response.json({id:"test"});}if(request.action==='read-json')return Response.json({data:structuredClone(data),etag:data===null?undefined:String(version)});if(request.action==='write-json'){if(request.etag!==undefined&&request.etag!==String(version)||request.onlyIfNew&&data!==null)return Response.json({modified:false});data=structuredClone(request.data);version++;return Response.json({modified:true,etag:String(version)});}throw Error('Unexpected request');};
function totp(secret:string,counter=Math.floor(Date.now()/30000)){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,value=0;const bytes:number[]=[];for(const c of secret){value=(value<<5)|alphabet.indexOf(c);bits+=5;if(bits>=8){bytes.push((value>>>(bits-8))&255);bits-=8;}}const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(counter));const digest=createHmac('sha1',Buffer.from(bytes)).update(b).digest(),offset=digest[digest.length-1]&15;return String((digest.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');}
test('email OTP is required, single use, and preserves authenticator MFA',async()=>{const email='admin@example.test',password='a long testing password';const challenge=await signIn(email,password);assert.ok(challenge&&'emailOtpRequired' in challenge);const login=await signIn(email,password,'',otp);assert.ok(login&&'token' in login&&login.token&&login.actor);const id=login.actor.id;assert.ok(await actorFromToken(login.token));assert.equal(await signIn(email,password,'',otp),null);const setup=await factorSetup(id,password);assert.ok(setup);const codes=await factorEnable(id,totp(setup.secret));assert.equal(codes?.length,10);assert.equal(await actorFromToken(login.token),null);await signIn(email,password);const next=totp(setup.secret,Math.floor(Date.now()/30000)+1);const second=await signIn(email,password,next,otp);assert.ok(second&&'token' in second&&second.token);assert.equal(await signIn(email,password,next,otp),null);});
