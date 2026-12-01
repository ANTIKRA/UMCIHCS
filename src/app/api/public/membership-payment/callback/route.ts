import {NextResponse} from "next/server";
import {publicOrigin,tokenReference,verifyPayment} from "@/modules/membership/application/payment";
export async function GET(request:Request){const params=new URL(request.url).searchParams;const token=params.get("token")??"";try{const reference=tokenReference(token);await verifyPayment(reference,params.get("transaction_id")??undefined).catch(()=>false);return NextResponse.redirect(`${publicOrigin()}/membership/pay?token=${encodeURIComponent(token)}`);}catch{return NextResponse.redirect(new URL("/membership/track",request.url));}}
