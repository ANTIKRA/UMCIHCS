import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { randomBytes, randomInt, randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { Database } from './database.js';
import { verifyFactor } from './mfa.js';
import { tokenHash, verifyPassword } from './password.js';
import { sendEmail } from './mail.js';
function otpHash(id:string,code:string){const secret=process.env.ADMIN_EMAIL_OTP_SECRET;if(!secret||secret.length<32)throw new HttpException('Email verification is not configured.',503);return createHmac('sha256',secret).update(`${id}:${code}`).digest('hex');}
export const cookie = 'umcihcs_admin_session';
@Injectable()
export class AuthService {
 constructor(@Inject(Database) private readonly db: Database) {}
 async actor(token?: string) { if (!token || !/^[a-f0-9]{64}$/.test(token)) return null; const result = await this.db.pool.query('SELECT a.id,a.name,a.email,a.role,a.roles FROM sessions s JOIN administrators a ON a.id=s.administrator_id WHERE s.token_hash=$1 AND s.expires_at>now() AND a.active=true', [tokenHash(token)]); return result.rows[0] ?? null; }
 async signIn(email: string, password: string, rememberMe = false, code = '', emailCode = '') {
  const client=await this.db.pool.connect();
  try { await client.query('BEGIN'); const found=await client.query('SELECT * FROM administrators WHERE email=$1 AND active=true FOR UPDATE',[email.trim().toLowerCase()]); const user=found.rows[0]; const valid=await verifyPassword(password,user?.password_hash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`); if(!user || !valid) throw new HttpException('Invalid email or password.',HttpStatus.UNAUTHORIZED);
   const challenge=(await client.query('SELECT * FROM admin_email_challenges WHERE administrator_id=$1',[user.id])).rows[0];
   if(!emailCode){
    if(challenge && Date.now()-new Date(challenge.sent_at).getTime()<60000){await client.query('COMMIT');return {emailOtpRequired:true as const,mfaRequired:Boolean(user.mfa_secret)};}
    const otp=String(randomInt(0,1000000)).padStart(6,'0');
    if(!await sendEmail(user.email,'Your UMCIHCS Login Verification Code',`Dear ${user.name},\n\nYour verification code is ${otp}. It expires in 5 minutes. Do not share this code.`))throw new HttpException('Unable to send verification email. Please try again.',503);
    await client.query("INSERT INTO admin_email_challenges(administrator_id,code_hash,expires_at) VALUES($1,$2,now()+interval '5 minutes') ON CONFLICT(administrator_id) DO UPDATE SET code_hash=$2,expires_at=now()+interval '5 minutes',sent_at=now(),attempts=0",[user.id,otpHash(user.id,otp)]);
    await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),user.id,'email_otp_sent']);await client.query('COMMIT');return {emailOtpRequired:true as const,mfaRequired:Boolean(user.mfa_secret)};
   }
   if(!challenge||new Date(challenge.expires_at).getTime()<=Date.now()||challenge.attempts>=5)throw new HttpException('Verification code expired or attempts exhausted. Request a new code.',401);
   const validOtp=/^\d{6}$/.test(emailCode)&&timingSafeEqual(Buffer.from(challenge.code_hash),Buffer.from(otpHash(user.id,emailCode)));
   if(!validOtp){await client.query('UPDATE admin_email_challenges SET attempts=attempts+1 WHERE administrator_id=$1',[user.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),user.id,'email_otp_failed']);await client.query('COMMIT');throw new HttpException('Invalid email verification code.',401);}
   if(user.mfa_secret && !code){await client.query('COMMIT');return {emailOtpRequired:true as const,mfaRequired:true as const};}
   if(user.mfa_secret && !await verifyFactor(client,user,code)){await client.query('UPDATE admin_email_challenges SET attempts=attempts+1 WHERE administrator_id=$1',[user.id]);await client.query('COMMIT');throw new HttpException('Invalid authenticator or recovery code.',401);}
   await client.query('DELETE FROM admin_email_challenges WHERE administrator_id=$1',[user.id]);await client.query('INSERT INTO audit_events(id,actor_id,action) VALUES($1,$2,$3)',[randomUUID(),user.id,'email_otp_verified']);
   const token=randomBytes(32).toString('hex');const maxAge=(rememberMe?7*24:8)*60*60*1000;await client.query('INSERT INTO sessions(token_hash,administrator_id,expires_at) VALUES ($1,$2,$3)',[tokenHash(token),user.id,new Date(Date.now()+maxAge)]);await client.query('UPDATE administrators SET last_login_at=now() WHERE id=$1',[user.id]);await client.query('COMMIT');return {emailOtpRequired:false as const,mfaRequired:false as const,token,maxAge,actor:{id:user.id,name:user.name,email:user.email,role:user.role,roles:user.roles}};
  } catch(error){await client.query('ROLLBACK');throw error;} finally{client.release();}
 }
}
