import { Body, Controller, Get, HttpCode, HttpException, Inject, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';
import { tokenHash } from './password.js';
const draft=z.object({id:z.uuid(),name:z.string().trim().max(180).default(''),category:z.union([z.string().regex(/^[a-z][a-z0-9_-]{1,39}$/),z.literal('')]).default(''),email:z.union([z.email().max(200),z.literal('')]).default(''),phone:z.union([z.string().regex(/^\+[1-9]\d{7,14}$/),z.literal('')]).default('')}).refine(value=>!!value.email||!!value.phone);
@Controller('api')
export class DraftController {
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 @Post('public/application-drafts') @HttpCode(200) async save(@Body() body:unknown){const parsed=draft.safeParse(body);if(!parsed.success)throw new HttpException({error:'Invalid contact details.'},400);const value=parsed.data;await this.db.pool.query("INSERT INTO application_drafts(token_hash,applicant_name,applicant_type,email,phone) VALUES($1,$2,$3,$4,$5) ON CONFLICT(token_hash) DO UPDATE SET applicant_name=EXCLUDED.applicant_name,applicant_type=EXCLUDED.applicant_type,email=EXCLUDED.email,phone=EXCLUDED.phone,updated_at=now() WHERE application_drafts.completed_at IS NULL",[tokenHash(value.id),value.name,value.category,value.email.toLowerCase(),value.phone]);return{ok:true};}
 @Get('portal/application-drafts') async list(@Req() req:Request){const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)throw new HttpException({error:'Authentication required.'},401);if(!actor.roles.some((role:string)=>['super_admin','membership_admin'].includes(role)))throw new HttpException({error:'Access denied.'},403);const result=await this.db.pool.query('SELECT token_hash AS id,applicant_name AS name,applicant_type AS category,email,phone,created_at AS "createdAt",updated_at AS "updatedAt" FROM application_drafts WHERE completed_at IS NULL ORDER BY updated_at DESC');return{items:result.rows};}
}
