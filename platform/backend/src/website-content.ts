import { Body, Controller, Get, HttpException, Inject, Param, Post, Put, Req } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AuthService, cookie } from './auth.js';
import { Database } from './database.js';
const fields={about:{who:'Who we are',approach:'Our approach',vision:'Our vision',mission:'Our mission'}} as const;
function isField(page:string,field:string){return page==='about'&&Object.hasOwn(fields.about,field)}
function fail(message:string,status=400):never{throw new HttpException({error:message},status)}
@Controller('api')
export class WebsiteContentController{
 constructor(@Inject(Database) private db:Database,@Inject(AuthService) private auth:AuthService){}
 async editor(req:Request){const actor=await this.auth.actor(req.cookies?.[cookie]);if(!actor)fail('Authentication required.',401);if(!actor.roles.some((role:string)=>['super_admin','content_admin'].includes(role)))fail('Access denied.',403);return actor}
 @Get('public/website-content/:page') async publicPage(@Param('page') page:string){if(page!=='about')fail('Page not found.',404);const result=await this.db.pool.query('SELECT field_key,published_value FROM website_content WHERE page_key=$1 AND published_value IS NOT NULL',[page]);return{fields:Object.fromEntries(result.rows.map(row=>[row.field_key,row.published_value]))}}
 @Get('portal/website-content') async list(@Req() req:Request){await this.editor(req);const result=await this.db.pool.query('SELECT page_key AS page,field_key AS field,draft_value AS draft,published_value AS published,updated_at AS "updatedAt",published_at AS "publishedAt" FROM website_content ORDER BY page_key,field_key');return{pages:fields,items:result.rows}}
 @Put('portal/website-content/:page/:field') async save(@Req() req:Request,@Param('page') page:string,@Param('field') field:string,@Body() body:unknown){const actor=await this.editor(req);if(!isField(page,field))fail('Content field not found.',404);const parsed=z.object({value:z.string().trim().min(1).max(6000)}).strict().safeParse(body);if(!parsed.success)fail('Enter content of up to 6,000 characters.');const client=await this.db.pool.connect();try{await client.query('BEGIN');await client.query('INSERT INTO website_content(page_key,field_key,draft_value,updated_by) VALUES($1,$2,$3,$4) ON CONFLICT(page_key,field_key) DO UPDATE SET draft_value=$3,updated_by=$4,updated_at=now()',[page,field,parsed.data.value,actor.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,`website_draft_saved:${page}:${field}`]);await client.query('COMMIT');return{ok:true}}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}}
 @Post('portal/website-content/:page/:field/publish') async publish(@Req() req:Request,@Param('page') page:string,@Param('field') field:string){const actor=await this.editor(req);if(!isField(page,field))fail('Content field not found.',404);const client=await this.db.pool.connect();try{await client.query('BEGIN');const result=await client.query('UPDATE website_content SET published_value=draft_value,published_at=now() WHERE page_key=$1 AND field_key=$2 RETURNING field_key',[page,field]);if(!result.rowCount)fail('Save a draft first.',404);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),actor.id,`website_content_published:${page}:${field}`]);await client.query('COMMIT');return{ok:true}}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}}
}
