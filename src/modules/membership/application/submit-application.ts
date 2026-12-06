import { uploadPortalDocument } from "@/modules/shared/infrastructure/portal-storage-client";
import { documents,validateBrief } from "@/domain/membership/brief";
import type { ApplicationDocument, NewApplication } from "../domain/models";
import { membershipRepository } from "../infrastructure/repository-factory";
import { sendEmail } from "@/modules/notifications/infrastructure/email";
import { paymentAmount,publicOrigin, paymentToken } from "./payment";

export async function submitMembershipApplication(form:FormData){
 if(process.env.PORTAL_DEMO_MODE==="true")throw new Error("Submission is not configured in demo mode.");
 const data:Record<string,unknown>={};
 for(const k of ["full_name","district_city","phone_primary","email","gender","membership_category","shares"])data[k]=String(form.get(k)??"").trim();
 for(const k of ["declaration_accurate","declaration_review"])data[k]=form.get(k)==="on";
 if(form.get("policy_acknowledged")==="on"){data.policy_acknowledged=true;data.policy_version=String(form.get("policy_version")??"").slice(0,64);data.policy_acknowledged_at=new Date().toISOString();}
 const errors=validateBrief(data);const files:{file:File;label:string}[]=[];
 for(const [key,label,accept,required,business] of documents){if(business&&data.membership_category!=="business")continue;const file=form.get(key);if(!(file instanceof File)||!file.size){if(required)errors[key]="Please attach this document.";continue;}if(!accept.split(",").includes(file.type)||file.size>2*1024*1024)errors[key]="This file cannot be uploaded. Please choose another accepted file.";else files.push({file,label});}
 if(files.reduce((a,b)=>a+b.file.size,0)>4*1024*1024)errors.documents="These attachments cannot be uploaded together. Please choose different files.";
 if(Object.keys(errors).length)return {accepted:false,errors};
 const amount=paymentAmount(Number(data.shares));const origin=publicOrigin();
 const reference=`APP-${new Date().getFullYear()}-${crypto.randomUUID().replaceAll("-","").toUpperCase()}`;
 const payment={reference:`UMC-${crypto.randomUUID()}`,amount};
 const token=paymentToken(reference);
 const stored:ApplicationDocument[]=[];
 for(const {file,label} of files){const key=`membership/${reference}/${crypto.randomUUID()}`;await uploadPortalDocument(key,file,{name:file.name,type:file.type,reference});stored.push({key,name:file.name,type:file.type,size:file.size,label});}
 const input:NewApplication={reference,applicantType:"individual",applicantName:String(data.full_name),email:String(data.email).toLowerCase(),phone:String(data.phone_primary),location:String(data.district_city),submittedAt:new Date().toISOString(),data,document:null,documents:stored,payment};
 const created=await membershipRepository().createApplication(input);
 const url=`${origin}/membership/pay?token=${encodeURIComponent(token)}`;
 const result=await sendEmail({to:input.email,subject:`UMCIHCS application received — ${reference}`,text:`Your application has been received.\nApplication ID: ${reference}\nProceed to pay: ${url}\nTrack your application: ${origin}/membership/track\nMembership is subject to review.`,action:{label:"Proceed to Pay",url}}).catch(()=>({delivered:false}));
 const administrator=process.env.MEMBERSHIP_NOTIFICATION_EMAIL?.trim()||process.env.PORTAL_SUPERADMIN_EMAIL?.trim();
 if(administrator)await sendEmail({to:administrator,subject:`New membership application — ${reference}`,text:`Application ID: ${reference}\nA new application is awaiting payment. Review it in the administrative portal.`}).catch(()=>({delivered:false}));
 return {accepted:true,...created,paymentUrl:url,email:{applicant:result.delivered}};
}
