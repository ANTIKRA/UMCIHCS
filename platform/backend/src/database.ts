import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
@Injectable()
export class Database implements OnModuleDestroy {
 readonly pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
 async onModuleDestroy() { await this.pool.end(); }
}
