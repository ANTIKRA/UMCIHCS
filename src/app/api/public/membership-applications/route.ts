import { NextResponse } from "next/server";
import { submitMembershipApplication } from "@/modules/membership/application/submit-application";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if(Number(request.headers.get("content-length")??0)>5*1024*1024)return NextResponse.json({error:"Unable to upload the attachments. Please choose different files."},{status:413});
    const form = await request.formData();
    const result = await submitMembershipApplication(form);
    return NextResponse.json(result, { status: result.accepted ? 201 : 400 });
  } catch (error) {
    const message = error instanceof Error && error.message.includes("not configured") ? "Application service is not configured." : "Unable to submit the application. Please try again.";
    const unavailable = message.includes("not configured");
    return NextResponse.json({ error: message }, { status: unavailable ? 503 : 400 });
  }
}
