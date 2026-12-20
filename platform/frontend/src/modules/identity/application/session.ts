import { backendGet } from "@/modules/shared/infrastructure/backend-client";
import { hasPermission, isPortalRole, type PortalActor, type PortalPermission } from "./permissions";
export async function currentPortalActor(): Promise<PortalActor | null> {
  try { const { actor } = await backendGet<{ actor: PortalActor | null }>("/api/portal/session"); return actor && isPortalRole(actor.role) ? actor : null; } catch { return null; }
}
export async function authorizedPortalActor(permission: PortalPermission) {
  const actor = await currentPortalActor();
  return actor && hasPermission(actor, permission) ? actor : null;
}
