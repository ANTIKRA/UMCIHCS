import type { Options, Store } from 'express-rate-limit';
import { createHash } from 'node:crypto';
import { Database } from './database.js';
export class DatabaseRateStore implements Store {
 readonly localKeys=false;
 readonly prefix:string;
 private windowMs=0;
 constructor(private readonly db:Database,prefix:string){this.prefix=prefix;}
 init(options:Options){this.windowMs=options.windowMs;}
 private key(value:string){return `${this.prefix}:${createHash('sha256').update(value).digest('hex')}`;}
 async increment(key:string){const r=await this.db.pool.query(`INSERT INTO rate_limits(key,hits,reset_at) VALUES($1,1,now()+($2::integer * interval '1 millisecond')) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN rate_limits.reset_at<=now() THEN 1 ELSE rate_limits.hits+1 END,reset_at=CASE WHEN rate_limits.reset_at<=now() THEN now()+($2::integer * interval '1 millisecond') ELSE rate_limits.reset_at END RETURNING hits,reset_at`,[this.key(key),this.windowMs]);return{totalHits:r.rows[0].hits,resetTime:new Date(r.rows[0].reset_at)};}
 async decrement(key:string){await this.db.pool.query('UPDATE rate_limits SET hits=GREATEST(hits-1,0) WHERE key=$1',[this.key(key)]);}
 async resetKey(key:string){await this.db.pool.query('DELETE FROM rate_limits WHERE key=$1',[this.key(key)]);}
}
