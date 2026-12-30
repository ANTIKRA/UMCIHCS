import { Catch, HttpException, type ArgumentsHost, type ExceptionFilter, type INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { Database } from './database.js';
import { DatabaseRateStore } from './rate-store.js';
@Catch()
class SafeExceptionFilter implements ExceptionFilter {
 catch(exception:unknown,host:ArgumentsHost){const res=host.switchToHttp().getResponse<Response>();if(res.headersSent)return;const status=exception instanceof HttpException?exception.getStatus():500;const details=exception instanceof HttpException?exception.getResponse():null;const error=typeof details==='string'?details:details && typeof details==='object' && 'error' in details && typeof details.error==='string'?details.error:status===500?'Service unavailable.':'The request could not be completed.';res.status(status).json({error});}
}
export function configureSecurity(app:INestApplication,origin:string,additionalOrigins:string[] = []) {
 const allowedOrigins=[origin,...additionalOrigins];
 app.useGlobalFilters(new SafeExceptionFilter());
 const db=app.get(Database);
 const cleanup=()=>{void db.pool.query('DELETE FROM rate_limits WHERE reset_at < now()').catch(()=>{});};
 cleanup();const timer=setInterval(cleanup,60*60*1000);timer.unref();
 const proxyHops=Number(process.env.TRUST_PROXY_HOPS ?? '0');if(!Number.isInteger(proxyHops)||proxyHops<0||proxyHops>5)throw new Error('TRUST_PROXY_HOPS must be 0 to 5');
 if(proxyHops)app.getHttpAdapter().getInstance().set('trust proxy',proxyHops);
 app.use(helmet()); app.use(cookieParser());
 app.enableCors({origin:allowedOrigins, credentials:true});
 app.use((req: Request,res: Response,next: NextFunction) => { if (!['GET','HEAD','OPTIONS'].includes(req.method)) { const requestOrigin=req.get('origin'); if (req.get('sec-fetch-site') === 'cross-site' || (requestOrigin && !allowedOrigins.includes(requestOrigin))) {res.status(403).json({error:'Request origin is not permitted.'});return;} } next(); });
 const loginLimiter=rateLimit({windowMs:15*60*1000,limit:15,store:new DatabaseRateStore(db,'login'),standardHeaders:'draft-7',legacyHeaders:false});
 app.use('/api/portal/session',(req:Request,res:Response,next:NextFunction)=>{if(req.method==='POST') return loginLimiter(req,res,next);next();});
 app.use('/api/portal/two-factor',rateLimit({windowMs:15*60*1000,limit:15,store:new DatabaseRateStore(db,'two-factor'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/portal/article-link-preview',rateLimit({windowMs:60*1000,limit:30,store:new DatabaseRateStore(db,'article-link-preview'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/portal',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','private, no-store');next();});
 app.use('/api/public/membership-tracking',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','no-store');next();});
 app.use('/api/public/membership-tracking',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'tracking'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/membership-applications',rateLimit({windowMs:60*60*1000,limit:10,store:new DatabaseRateStore(db,'applications'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/application-drafts',rateLimit({windowMs:60*60*1000,limit:100,store:new DatabaseRateStore(db,'drafts'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/membership-payment',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'payment'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/admin-invitations',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','no-store');next();});
 app.use('/api/public/admin-invitations',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'admin-invitations'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/application-update',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','no-store');next();});
 app.use('/api/public/application-update',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'application-update'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/bank-confirmation',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','no-store');next();});
 app.use('/api/public/bank-confirmation',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'bank-confirmation'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/engagement',rateLimit({windowMs:15*60*1000,limit:40,store:new DatabaseRateStore(db,'engagement'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/newsletter',rateLimit({windowMs:60*60*1000,limit:10,store:new DatabaseRateStore(db,'newsletter'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/application-resume',(req:Request,res:Response,next:NextFunction)=>{res.setHeader('Cache-Control','no-store');next();});
 app.use(['/api/public/application-resume/request','/api/public/application-resume/verify'],rateLimit({windowMs:15*60*1000,limit:15,store:new DatabaseRateStore(db,'application-resume-verification'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/application-resume',rateLimit({windowMs:15*60*1000,limit:300,store:new DatabaseRateStore(db,'application-resume-drafts'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/enquiries',rateLimit({windowMs:15*60*1000,limit:20,store:new DatabaseRateStore(db,'enquiries'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/admin-password',rateLimit({windowMs:60*60*1000,limit:10,store:new DatabaseRateStore(db,'admin-password'),standardHeaders:'draft-7',legacyHeaders:false}));
 app.use('/api/public/member-verification',rateLimit({windowMs:15*60*1000,limit:100,store:new DatabaseRateStore(db,'member-verification'),standardHeaders:'draft-7',legacyHeaders:false}));
}
