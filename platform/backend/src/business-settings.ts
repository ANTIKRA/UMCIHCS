import { Body, Controller, Get, HttpException, Inject, Put, Req } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';
@Controller('api/portal/business-settings')
export class BusinessSettingsController {
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 async superAdmin(req:Request){const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)throw new HttpException({error:'Authentication required.'},401);if(!actor.roles.includes('super_admin'))throw new HttpException({error:'Access denied.'},403);return actor}
 @Get() async get(@Req() req:Request){await this.superAdmin(req);const result=await this.db.pool.query('SELECT application_intake_open AS "applicationIntakeOpen",max_shares_per_order AS "maxSharesPerOrder",ordinary_membership_fee AS "ordinaryMembershipFee",business_membership_fee AS "businessMembershipFee",updated_at AS "updatedAt" FROM system_settings WHERE id=1');return result.rows[0]}
 @Put() async update(@Req() req:Request,@Body() body:unknown){const actor=await this.superAdmin(req);const parsed=z.object({applicationIntakeOpen:z.boolean(),maxSharesPerOrder:z.number().int().min(1).max(100000),ordinaryMembershipFee:z.number().int().min(0).max(10000000).optional(),businessMembershipFee:z.number().int().min(0).max(10000000).optional()}).strict().safeParse(body);if(!parsed.success)throw new HttpException({error:'Enter valid settings.'},400);const client=await this.db.pool.connect();try{await client.query('BEGIN');await client.query('UPDATE system_settings SET application_intake_open=$1,max_shares_per_order=$2,ordinary_membership_fee=COALESCE($3,ordinary_membership_fee),business_membership_fee=COALESCE($4,business_membership_fee),updated_at=now() WHERE id=1',[parsed.data.applicationIntakeOpen,parsed.data.maxSharesPerOrder,parsed.data.ordinaryMembershipFee??null,parsed.data.businessMembershipFee??null]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,'business_settings_changed']);await client.query('COMMIT');return{ok:true}}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}}
}
