import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import type { Options } from 'express-rate-limit';
import { DatabaseRateStore } from '../src/rate-store.js';
const url=process.env.TEST_DATABASE_URL;
test('rate limits are shared and increment atomically across instances',{skip:!url},async()=>{const parsed=new URL(url!);assert.equal(parsed.hostname,'127.0.0.1');assert.equal(parsed.pathname,'/umcihcs_test');const pool=new Pool({connectionString:url});const prefix=`test-${randomUUID()}`;const database={pool} as any;const first=new DatabaseRateStore(database,prefix),second=new DatabaseRateStore(database,prefix);first.init({windowMs:60000} as Options);second.init({windowMs:60000} as Options);try{const hits=await Promise.all(Array.from({length:12},(_,i)=>(i%2?first:second).increment('127.0.0.1')));assert.deepEqual(hits.map(x=>x.totalHits).sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));await first.resetKey('127.0.0.1');assert.equal((await second.increment('127.0.0.1')).totalHits,1);}finally{await first.resetKey('127.0.0.1');await pool.end();}});
