type OutgoingEmail = { to: string | string[]; subject: string; text: string; idempotencyKey?: string; replyTo?: string; senderName?: string; action?: {label:string;url:string} };

const cleanHeader = (value: string) => value.replace(/[\r\n]/g, " ").trim();

export function emailDeliveryIsConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(input: OutgoingEmail) {
  if (!emailDeliveryIsConfigured()) return { delivered: false as const, reason: "Email delivery is not configured." };
  const fromAddress = cleanHeader(process.env.EMAIL_FROM!);
  const senderName = cleanHeader(input.senderName ?? "UMCIHCS Secretariat");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", ...(input.idempotencyKey ? {"Idempotency-Key": input.idempotencyKey} : {}) },
    body: JSON.stringify({
      from: `${senderName} <${fromAddress}>`,
      to: Array.isArray(input.to) ? input.to : [input.to],
      reply_to: input.replyTo ? cleanHeader(input.replyTo) : undefined,
      subject: cleanHeader(input.subject),
      text: input.text,
      html: `<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#242424"><div style="background:#711632;color:white;padding:24px;font-size:20px;font-weight:bold">UMCIHCS Secretariat</div><div style="padding:24px;line-height:1.65"><p>${escapeHtml(input.text).replaceAll("\n","<br>")}</p>${input.action ? `<p><a style="background:#711632;color:white;padding:12px 20px;text-decoration:none" href="${escapeHtml(input.action?.url ?? "")}">${escapeHtml(input.action?.label ?? "")}</a></p>` : ""}</div><div style="padding:16px;background:#f4f4f4;font-size:12px">UMCIHCS · info@umcihcs.org</div></div>`,
    }),
    cache: "no-store",
  });
  if (!response.ok) return { delivered: false as const, reason: "The email service could not deliver this message." };
  return { delivered: true as const };
}

function escapeHtml(value:string){return value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");}
