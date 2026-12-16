import {NextResponse} from "next/server";
import {checkout,paymentSummary} from "@/modules/membership/application/payment";
export async function POST(request:Request){try{const {token,acknowledged}=await request.json();if(typeof token!=="string"||token.length>500)throw new Error();return NextResponse.json({link:await checkout(token,acknowledged===true)});}catch{return NextResponse.json({error:"Payment is currently unavailable. Please try again or contact support."},{status:503});}}

export async function GET(request:Request){try{return NextResponse.json(await paymentSummary(new URL(request.url).searchParams.get("token")??""),{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"Invalid or expired payment link."},{status:400});}}
