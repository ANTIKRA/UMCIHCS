import {NextResponse} from "next/server";
import {checkout} from "@/modules/membership/application/payment";
export async function POST(request:Request){try{const {token}=await request.json();if(typeof token!=="string"||token.length>500)throw new Error();return NextResponse.json({link:await checkout(token)});}catch{return NextResponse.json({error:"Payment is currently unavailable. Please try again or contact support."},{status:503});}}
