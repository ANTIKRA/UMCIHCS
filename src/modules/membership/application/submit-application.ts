import { uploadPortalDocument } from "@/modules/shared/infrastructure/portal-storage-client";
import { documents,validateBrief } from "@/domain/membership/brief";
import type { ApplicationDocument, NewApplication } from "../domain/models";
import { membershipRepository } from "../infrastructure/repository-factory";
import { sendEmail } from "@/modules/notifications/infrastructure/email";
import { feeBreakdown,publicOrigin, paymentToken } from "./payment";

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
 const breakdown=feeBreakdown(Number(data.shares),String(data.membership_category));data.fee_breakdown=breakdown;const amount=breakdown.total;const origin=publicOrigin();
 const reference=`APP-${new Date().getFullYear()}-${crypto.randomUUID().replaceAll("-","").toUpperCase()}`;
 const payment={reference:`UMC-${crypto.randomUUID()}`,amount};
 const token=paymentToken(reference);
 const stored:ApplicationDocument[]=[];
 for(const {file,label} of files){const key=`membership/${reference}/${crypto.randomUUID()}`;await uploadPortalDocument(key,file,{name:file.name,type:file.type,reference});stored.push({key,name:file.name,type:file.type,size:file.size,label});}
 const input:NewApplication={reference,applicantType:data.membership_category==="business"?"organization":"individual",applicantName:String(data.full_name),email:String(data.email).toLowerCase(),phone:String(data.phone_primary),location:String(data.district_city),submittedAt:new Date().toISOString(),data,document:null,documents:stored,payment};
 const created=await membershipRepository().createApplication(input);
 const url=`${origin}/membership/pay?token=${encodeURIComponent(token)}`;
 const category=String(data.membership_category); const details=`Application reference: ${reference}\nMembership category: ${category}\nDate of submission: ${input.submittedAt.slice(0,10)}`;
 const result=await sendEmail({to:input.email,subject:"Membership Application Received | UMCIHCS",text:`Dear ${input.applicantName},\n\nThank you for applying for ${category} membership in the Uganda Medical Cannabis and Industrial Hemp Cooperative Society (UMCIHCS).\n\nWe are pleased to confirm that your membership application has been successfully submitted.\n\nApplication details\n${details}\n\nNext step: Complete your payment\n\nTo proceed with your application, please complete the required payment using the button below.\nAmount payable: UGX ${amount.toLocaleString("en-UG")}\n\nOr use the link below:\n${url}\n\nShould you require assistance, please contact us at info@umcihcs.org.\n\nKind regards,\nThe Secretariat`,action:{label:"Pay Now",url},idempotencyKey:`application-${reference}-applicant`}).catch(()=>({delivered:false}));
 await sendEmail({to:process.env.MEMBERSHIP_NOTIFICATION_EMAIL?.trim()||"info@umcihcs.org",subject:`New Membership Application | ${reference}`,text:`Notice:\n\nA new membership application has been successfully submitted through ${origin}.\n\nApplication details\nApplicant name: ${input.applicantName}\n${details}\nEmail address: ${input.email}\nTelephone number: ${input.phone}\nAmount payable: UGX ${amount}\nPayment status: Pending\n\n${result.delivered?"An acknowledgement email containing payment instructions has been sent to the applicant.":"Applicant acknowledgement delivery could not be confirmed."}\n\nThis is an automated notification from the UMCIHCS Management System.`,idempotencyKey:`application-${reference}-company`}).catch(()=>({delivered:false}));
 return {accepted:true,...created,paymentUrl:url,email:{applicant:result.delivered}};
}
