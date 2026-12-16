import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/modules/identity/application/api-authorization";
import { membershipRepository } from "@/modules/membership/infrastructure/repository-factory";

import {sendEmail} from "@/modules/notifications/infrastructure/email";
const statusInput = z.object({ status: z.enum(["pending", "under_review", "clarification_requested", "approved", "rejected"]), reason: z.string().trim().max(2000).optional() });

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authorization = await authorizeApi(request, "applications:view");
  if ("response" in authorization) return authorization.response;
  const item = await membershipRepository().getApplication((await params).id);
  return item ? NextResponse.json(item) : NextResponse.json({ error: "Application not found." }, { status: 404 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "The request body is invalid." }, { status: 400 }); }
  const parsed = statusInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid application status." }, { status: 400 });
  const permission = parsed.data.status === "approved" || parsed.data.status === "rejected" ? "applications:decide" : "applications:review";
  const authorization = await authorizeApi(request, permission);
  if ("response" in authorization) return authorization.response;
  const id = (await params).id;
  if(parsed.data.status === "rejected" && !parsed.data.reason) return NextResponse.json({error:"Provide a reason for rejection."},{status:400});
  try {
  if (parsed.data.status === "approved") {const repo=membershipRepository();const application=await repo.getApplication(id);const member=await repo.approveApplication(id, authorization.actor.id, authorization.actor.name);await sendEmail({to:member.email,subject:"Congratulations! Welcome to UMCIHCS",idempotencyKey:`approval-${member.id}`,text:`Dear ${member.displayName},\n\nCongratulations!\n\nWe are pleased to inform you that your membership application has been successfully reviewed and approved. You are now officially a member of the Uganda Medical Cannabis and Industrial Hemp Cooperative Society (UMCIHCS).\n\nYour membership details\nMember name: ${member.displayName}\nMembership ID: ${member.memberNumber}\nMembership category: ${application?.data.membership_category??member.memberType}\nEffective date of membership: ${member.admittedAt.slice(0,10)}\n\nWhat happens next?\n\nThe Secretariat will provide you with further information regarding your membership, participation in cooperative activities, and other relevant opportunities and obligations.\n\nWe look forward to your participation and contribution towards the responsible and sustainable development of Uganda’s medical cannabis and industrial hemp sector.\n\nWelcome, let’s build Uganda medical cannabis and industrial hemp industry together!\n\nKind regards,\nThe Secretariat`}).catch(()=>({delivered:false}));}
  else await membershipRepository().updateApplicationStatus(id, parsed.data.status, authorization.actor.id, authorization.actor.name, parsed.data.reason);
  } catch { return NextResponse.json({error:"Unable to change status. Confirm payment first."},{status:409}); }
  return NextResponse.json({ ok: true });
}
