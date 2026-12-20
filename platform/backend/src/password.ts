import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCallback);
export async function hashPassword(password: string): Promise<string> { const salt = randomBytes(16).toString('hex'); const key = await scrypt(password, salt, 64) as Buffer; return `${salt}:${key.toString('hex')}`; }
export async function verifyPassword(password: string, stored: string): Promise<boolean> { const [salt, hash] = stored.split(':'); if (!salt || !hash || !/^[0-9a-f]{128}$/.test(hash)) return false; const expected = Buffer.from(hash, 'hex'); const actual = await scrypt(password, salt, 64) as Buffer; return timingSafeEqual(actual, expected); }
export function tokenHash(token: string): string { return createHash('sha256').update(token).digest('hex'); }
