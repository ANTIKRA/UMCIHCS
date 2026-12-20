import 'reflect-metadata';
import { Database } from './database.js';
import { startNotifications } from './notifications.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.js';
import { configureSecurity } from './security.js';

async function bootstrap() {
 if (!['development','test','production'].includes(process.env.NODE_ENV ?? '')) throw new Error('NODE_ENV must be development, test or production');
 if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
 if (!process.env.FRONTEND_ORIGIN) throw new Error('FRONTEND_ORIGIN is required');
 const origin = new URL(process.env.FRONTEND_ORIGIN).origin;
 if (process.env.NODE_ENV === 'production' && !origin.startsWith('https://')) throw new Error('FRONTEND_ORIGIN must use HTTPS in production');
 const apiOrigin = process.env.API_PUBLIC_ORIGIN ? new URL(process.env.API_PUBLIC_ORIGIN).origin : undefined;
 if (apiOrigin && process.env.NODE_ENV === 'production' && !apiOrigin.startsWith('https://')) throw new Error('API_PUBLIC_ORIGIN must use HTTPS in production');
 const adminOrigin = process.env.ADMIN_ORIGIN ? new URL(process.env.ADMIN_ORIGIN).origin : undefined;
 if (adminOrigin && process.env.NODE_ENV === 'production' && !adminOrigin.startsWith('https://')) throw new Error('ADMIN_ORIGIN must use HTTPS in production');
 const app = await NestFactory.create(AppModule, { bodyParser:true, rawBody:true });
 configureSecurity(app,origin,adminOrigin ? [adminOrigin] : []);
 if(!process.env.ADMIN_EMAIL_OTP_SECRET || process.env.ADMIN_EMAIL_OTP_SECRET.length<32)throw new Error('ADMIN_EMAIL_OTP_SECRET must contain at least 32 characters');
 await app.listen(Number(process.env.PORT || 4000),process.env.BIND_ADDRESS || '127.0.0.1');
 startNotifications(app.get(Database).pool);
}
bootstrap().catch(error=>{console.error(error.message);process.exitCode=1;});
