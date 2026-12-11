import { NextResponse } from "next/server";
import { actorFromToken,cookieName,factorStatus } from "@/modules/identity/infrastructure/portal-auth";
export async function GET(request:Request){const token=request.headers.get("cookie")?.split(";").map(v=>v.trim()).find(v=>v.startsWith(`${cookieName}=`))?.slice(cookieName.length+1);const actor=await actorFromToken(token);if(!actor)return NextResponse.json({error:"Authentication required."},{status:401});return NextResponse.json({enabled:await factorStatus(actor.id)},{headers:{"Cache-Control":"private, no-store"}});}
