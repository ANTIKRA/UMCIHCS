import { redirect } from "next/navigation";
import { authorizedPortalActor } from "@/modules/identity/application/session";
import { hasPermission } from "@/modules/identity/application/permissions";
import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { ShareRegister } from "@/presentation/components/portal/share-register";
import { ShareOrders } from "@/presentation/components/portal/share-orders";
export const dynamic="force-dynamic";
type Share={member_id:string;member_number:string;display_name:string;member_type:'individual'|'organization';status:string;shares:number;paid_at:string};
type Order={id:string;memberName:string;memberNumber:string;quantity:number;unitPrice:number;amount:number;status:string;createdAt:string;paymentId:string|null;paymentStatus:string|null};
export default async function SharesPage(){const actor=await authorizedPortalActor("shares:view");if(!actor)redirect("/portal/dashboard");const [{items},{items:orders},{items:members},payment]=await Promise.all([backendGet<{items:Share[]}>("/api/portal/shares"),backendGet<{items:Order[]}>("/api/portal/share-orders"),backendGet<{items:{id:string;memberNumber:string;name:string}[]}>("/api/portal/share-orders/members"),backendGet<{enabled:boolean}>("/api/portal/share-payments/config")]);return <div><ShareRegister items={items} members={members} canViewMember={hasPermission(actor,"members:view")} paymentEnabled={payment.enabled}/><ShareOrders paymentEnabled={payment.enabled} items={orders} canCancel={hasPermission(actor,"finance:manage")}/></div>}
