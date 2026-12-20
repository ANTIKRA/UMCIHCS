import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
import { hashPassword } from './password.js';
async function main() { const { DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env; if (!DATABASE_URL || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 16) throw new Error('DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL and a password of at least 16 characters are required'); const pool = new Pool({ connectionString: DATABASE_URL }); try { await pool.query('INSERT INTO administrators(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5)', [randomUUID(), ADMIN_NAME.trim(), ADMIN_EMAIL.trim().toLowerCase(), 'super_admin', await hashPassword(ADMIN_PASSWORD)]); console.log('Administrator created'); } finally { await pool.end(); } }
main().catch(error => { console.error(error.message); process.exitCode = 1; });
