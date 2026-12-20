import { Controller, Get, HttpCode, HttpException, Inject, Param, Post, Req, Res } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { Webhook } from 'svix';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';

function fail(error:string,status=400):never { throw new HttpException({error},status); }
function address(value:string) { return value.match(/<?([A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+)>?/i)?.[1]?.toLowerCase() ?? ''; }
function reference(subject:string) { return subject.match(/\b(?:[AB]\d{6}[A-Z]+[1-9]|UMC-[A-F0-9]{12})\b/i)?.[0]?.toUpperCase() ?? ''; }
async function resend(path:string) {
 const key=process.env.RESEND_INBOUND_API_KEY;if(!key)fail('Inbound email is not configured.',503);
 let response:globalThis.Response;
 try { response=await fetch(`https://api.resend.com${path}`,{headers:{Authorization:`Bearer ${key}`},signal:AbortSignal.timeout(15000),redirect:'error'}); } catch { return fail('Email provider is unavailable.',503); }
 if(!response.ok)fail('Email provider is unavailable.',503);
 const reader=response.body?.getReader();if(!reader)fail('Invalid email provider response.',502);
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>2_000_000){await reader.cancel();fail('Received email is too large.',413);}chunks.push(next.value);}
 const text=Buffer.concat(chunks).toString('utf8');
 try{return JSON.parse(text) as Record<string,unknown>;}catch{return fail('Invalid email provider response.',502);}
}
@Controller('api')
export class InboundController {
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 async authorize(req:Request){const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)fail('Authentication required.',401);if(!actor.roles.some((role:string)=>['super_admin','membership_admin'].includes(role)))fail('Access denied.',403);}
 @Post('webhooks/resend/inbound') @HttpCode(200)
 async receive(@Req() req:RawBodyRequest<Request>) {
  const secret=process.env.RESEND_INBOUND_WEBHOOK_SECRET;if(!secret||!process.env.RESEND_INBOUND_API_KEY)fail('Inbound email is not configured.',503);
  if(!req.rawBody)fail('Invalid webhook.',400);
  let event:unknown;try{new Webhook(secret).verify(req.rawBody.toString('utf8'),{'svix-id':req.header('svix-id')??'','svix-timestamp':req.header('svix-timestamp')??'','svix-signature':req.header('svix-signature')??''});event=JSON.parse(req.rawBody.toString('utf8'));}catch{fail('Invalid webhook signature.',401);}
  const parsed=z.object({type:z.string(),data:z.object({email_id:z.uuid()}).passthrough()}).passthrough().safeParse(event);if(!parsed.success)fail('Invalid webhook.',400);if(parsed.data.type!=='email.received')return{ok:true};
  const providerId=parsed.data.data.email_id;
  if((await this.db.pool.query('SELECT id FROM inbound_emails WHERE provider_id=$1',[providerId])).rowCount)return{ok:true};
  const data=await resend(`/emails/receiving/${providerId}?html_format=cid`);
  const received=z.object({id:z.uuid(),from:z.string().max(500),to:z.array(z.string().max(500)).max(50),received_for:z.array(z.string().max(500)).max(50).optional(),subject:z.string().max(2000).nullable().optional(),text:z.string().nullable().optional(),created_at:z.string().optional(),attachments:z.array(z.object({id:z.uuid(),filename:z.string().max(500).nullable().optional(),content_type:z.string().max(200).nullable().optional(),size:z.number().nonnegative().optional()}).passthrough()).max(100).optional()}).safeParse(data);
  if(!received.success||received.data.id!==providerId)fail('Invalid email provider response.',502);
  const email=received.data,sender=address(email.from),recipients=[...email.to,...(email.received_for??[])].map(address),mailbox=(process.env.INBOUND_MAILBOX||'info@umcihcs.org').toLowerCase();
  if(!sender||!recipients.includes(mailbox))return{ok:true};
  const subject=(email.subject??'').slice(0,500),ref=reference(subject);
  let applicationId:string|null=null;
  if(ref){const matched=await this.db.pool.query('SELECT id FROM applications WHERE reference=$1 AND lower(email)=$2 LIMIT 1',[ref,sender]);applicationId=matched.rows[0]?.id??null;}
  const inquiryRef=subject.match(/\[([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\]/i)?.[1];
  let enquiryId:string|null=null;
  if(inquiryRef){const matched=await this.db.pool.query('SELECT id FROM enquiries WHERE id=$1 AND lower(email)=$2 LIMIT 1',[inquiryRef,sender]);enquiryId=matched.rows[0]?.id??null;}
  const body=(email.text?.trim()||'[This email has no plain-text body. Open the original in the mailbox.]').slice(0,100000);
  const date=email.created_at&&Number.isFinite(Date.parse(email.created_at))?new Date(email.created_at):new Date();
  const attachments=(email.attachments??[]).map(a=>({id:a.id,name:(a.filename||'Attachment').replace(/[\x00-\x1f]/g,'').slice(0,180),type:a.content_type??'application/octet-stream',size:a.size??null}));
  await this.db.pool.query("WITH inserted AS (INSERT INTO inbound_emails(id,provider_id,application_id,sender,recipient,subject,body,attachments,received_at,enquiry_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(provider_id) DO NOTHING RETURNING id) UPDATE enquiries SET status='new' WHERE id=$10 AND EXISTS(SELECT 1 FROM inserted)",[randomUUID(),providerId,applicationId,sender,mailbox,subject,body,JSON.stringify(attachments),date,enquiryId]);
  return{ok:true};
 }
 @Get('portal/inbound-emails') async list(@Req() req:Request){await this.authorize(req);const result=await this.db.pool.query('SELECT e.id,e.application_id AS "applicationId",e.sender,e.subject,e.body,e.attachments,e.received_at AS "receivedAt",a.reference FROM inbound_emails e LEFT JOIN applications a ON a.id=e.application_id ORDER BY e.received_at DESC LIMIT 200');return{items:result.rows};}
 @Get('portal/inbound-emails/:id/attachments/:attachment') async attachment(@Req() req:Request,@Param('id') id:string,@Param('attachment') attachment:string,@Res() res:Response){
  await this.authorize(req);if(!z.uuid().safeParse(id).success||!z.uuid().safeParse(attachment).success)fail('Attachment not found.',404);
  const row=(await this.db.pool.query('SELECT provider_id,attachments FROM inbound_emails WHERE id=$1',[id])).rows[0];if(!row||!Array.isArray(row.attachments)||!row.attachments.some((a:{id:string})=>a.id===attachment))fail('Attachment not found.',404);
  const data=await resend(`/emails/receiving/${encodeURIComponent(row.provider_id)}/attachments/${attachment}`);let url:URL;try{url=new URL(String(data.download_url));}catch{fail('Attachment is unavailable.',502);}if(url.protocol!=='https:'||url.username||url.password)fail('Attachment is unavailable.',502);
  res.setHeader('Cache-Control','private, no-store');return res.redirect(303,url.toString());
 }
}
