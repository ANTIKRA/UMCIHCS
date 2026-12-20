import { Body, Controller, Get, HttpCode, HttpException, Inject, Param, Post, Req, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { randomBytes, randomUUID } from 'node:crypto';
import type { Request } from 'express';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';
import { tokenHash } from './password.js';

function fail(message:string,status=400):never{throw new HttpException({error:message},status)}
const tokenSchema=z.string().regex(/^[a-f0-9]{64}$/);
type Upload={fieldname:string;originalname:string;mimetype:string;size:number;buffer:Buffer};
function validFile(f:Upload){return f.fieldname==='documents'&&((f.mimetype==='application/pdf'&&f.buffer.subarray(0,5).toString()==='%PDF-')||(f.mimetype==='image/jpeg'&&f.buffer.subarray(0,3).equals(Buffer.from('ffd8ff','hex')))||(f.mimetype==='image/png'&&f.buffer.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))))}
@Controller('api')
export class ApplicationUpdatesController {
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 @Post('portal/applications/:id/request-information') async requestInformation(@Req() req:Request,@Param('id') id:string,@Body() body:unknown){
  const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)fail('Authentication required.',401);if(!actor.roles.some((r:string)=>['super_admin','membership_admin','reviewer'].includes(r)))fail('Access denied.',403);
  const p=z.object({body:z.string().trim().min(3).max(2000)}).strict().safeParse(body);if(!p.success||!z.uuid().safeParse(id).success)fail('Describe the information needed.');
  const origin=process.env.FRONTEND_ORIGIN;if(!origin)fail('The application update service is unavailable.',503);const token=randomBytes(32).toString('hex'),requestId=randomUUID(),link=new URL('/membership/update',origin);link.hash=token;
  const c=await this.db.pool.connect();try{await c.query('BEGIN');const application=(await c.query('SELECT * FROM applications WHERE id=$1 FOR UPDATE',[id])).rows[0];if(!application)fail('Application not found.',404);if(!application.paid_at||application.status!=='under_review')fail('Start review after payment is verified before requesting information.',409);
   await c.query("UPDATE application_information_requests SET expires_at=now() WHERE application_id=$1 AND used_at IS NULL",[id]);await c.query("INSERT INTO application_information_requests(id,application_id,token_hash,request_text,requested_by,expires_at) VALUES($1,$2,$3,$4,$5,now()+interval '7 days')",[requestId,id,tokenHash(token),p.data.body,actor.id]);
   await c.query("UPDATE applications SET status='clarification_requested',reviewed_at=now() WHERE id=$1",[id]);await c.query('INSERT INTO application_events(id,application_id,event_type,description,actor_name) VALUES($1,$2,$3,$4,$5)',[randomUUID(),id,'clarification_requested',`Information requested: ${p.data.body}`,actor.name]);
   await c.query('INSERT INTO notification_outbox(id,recipient,subject,body,action_label,action_url) VALUES($1,$2,$3,$4,$5,$6)',[`information:${requestId}:applicant`,application.email,`Information requested | ${application.reference}`,`Dear ${application.applicant_name},\n\nPlease provide the following information for your existing application ${application.reference}:\n\n${p.data.body}\n\nUse this link within seven days to respond or upload documents. The link can be used once.\n${link.toString()}`,'Update application',link.toString()]);
   await c.query('COMMIT');return{ok:true,queued:true};
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 }
 @Post('public/application-update/details') @HttpCode(200) async details(@Body() body:unknown){const p=z.object({token:tokenSchema}).strict().safeParse(body);if(!p.success)fail('This update link is invalid or expired.',404);const result=await this.db.pool.query("SELECT r.request_text,a.reference FROM application_information_requests r JOIN applications a ON a.id=r.application_id WHERE r.token_hash=$1 AND r.used_at IS NULL AND r.expires_at>now() AND a.status='clarification_requested'",[tokenHash(p.data.token)]);if(!result.rows[0])fail('This update link is invalid or expired.',404);return{reference:result.rows[0].reference,request:result.rows[0].request_text};}
 @Post('public/application-update') @HttpCode(200) @UseInterceptors(AnyFilesInterceptor({limits:{files:5,fileSize:2097152,fields:5,fieldSize:4096}})) async respond(@Body() body:unknown,@UploadedFiles() files:Upload[]){
  const p=z.object({token:tokenSchema,message:z.string().trim().max(2000).default(''),fullName:z.string().trim().min(2).max(180).optional(),phone:z.string().regex(/^\+[1-9]\d{7,14}$/).optional(),location:z.string().trim().min(1).max(180).optional()}).strict().safeParse(body);if(!p.success||!Array.isArray(files)||files.some(f=>!validFile(f))||files.reduce((n,f)=>n+f.size,0)>8388608||(!p.data.message&&!files.length&&!p.data.fullName&&!p.data.phone&&!p.data.location))fail('Enter a response or attach a valid PDF, JPEG or PNG file.');
  const c=await this.db.pool.connect();try{await c.query('BEGIN');const request=(await c.query("SELECT r.id,r.application_id,a.reference,a.applicant_name,a.status,a.paid_at FROM application_information_requests r JOIN applications a ON a.id=r.application_id WHERE r.token_hash=$1 AND r.used_at IS NULL AND r.expires_at>now() FOR UPDATE OF r,a",[tokenHash(p.data.token)])).rows[0];if(!request||request.status!=='clarification_requested'||!request.paid_at)fail('This update link is invalid or expired.',404);
   for(const file of files)await c.query('INSERT INTO application_documents(id,application_id,field_name,name,content_type,size,content) VALUES($1,$2,$3,$4,$5,$6,$7)',[randomUUID(),request.application_id,'additional',file.originalname.replace(/[\/\\\x00-\x1f]/g,'_').slice(0,180),file.mimetype,file.size,file.buffer]);
   if(p.data.message)await c.query('INSERT INTO application_notes(id,application_id,body,author_name) VALUES($1,$2,$3,$4)',[randomUUID(),request.application_id,p.data.message,'Applicant']);
   if(p.data.fullName||p.data.phone||p.data.location)await c.query(`UPDATE applications SET applicant_name=COALESCE($2,applicant_name),phone=COALESCE($3,phone),location=COALESCE($4,location),data=data || jsonb_strip_nulls(jsonb_build_object('full_name',$2::text,'phone_primary',$3::text,'district_city',$4::text)) WHERE id=$1`,[request.application_id,p.data.fullName??null,p.data.phone??null,p.data.location??null]);
   await c.query('UPDATE application_information_requests SET used_at=now() WHERE id=$1',[request.id]);await c.query("UPDATE applications SET status='pending' WHERE id=$1",[request.application_id]);await c.query('INSERT INTO application_events(id,application_id,event_type,description,actor_name) VALUES($1,$2,$3,$4,$5)',[randomUUID(),request.application_id,'applicant_responded',`Applicant responded with ${files.length} document(s)${p.data.fullName||p.data.phone||p.data.location?" and updated application details":""}.`,'Applicant']);
   await c.query('INSERT INTO notification_outbox(id,recipient,subject,body) VALUES($1,$2,$3,$4) ON CONFLICT(id) DO NOTHING',[`information:${request.id}:team`,'info@umcihcs.org',`Application response | ${request.reference}`,`${request.applicant_name} submitted the requested information for application ${request.reference}. The application is ready for review.`]);await c.query('COMMIT');return{ok:true,reference:request.reference};
  }catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 }
}
