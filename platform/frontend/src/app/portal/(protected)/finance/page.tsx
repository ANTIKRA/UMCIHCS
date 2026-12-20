import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { FinancialOverview, type OverviewData } from "@/presentation/components/portal/financial-overview";

export const dynamic="force-dynamic";
export default async function FinancePage({searchParams}:{searchParams:Promise<{from?:string;to?:string;period?:string}>}){
 if(!await authorizedPortalActor("finance:manage"))redirect("/portal/dashboard");
 const search=await searchParams,parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Kampala",year:"numeric",month:"2-digit"}).formatToParts(new Date()),year=Number(parts.find(p=>p.type==="year")?.value),month=Number(parts.find(p=>p.type==="month")?.value),first=`${year}-${String(month).padStart(2,"0")}-01`,last=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
 const valid=(value:unknown):value is string=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(`${value}T00:00:00Z`));
 const use=valid(search.from)&&valid(search.to)&&search.from<=search.to&&(Date.parse(search.to)-Date.parse(search.from))<=366*5*86400000,from=use?search.from!:first,to=use?search.to!:last,period=["monthly","quarterly","annually","custom"].includes(search.period??"")?search.period!:"monthly";
 const data=await backendGet<OverviewData>(`/api/portal/finance-overview?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
 return <FinancialOverview data={data} initialPeriod={period}/>;
}
