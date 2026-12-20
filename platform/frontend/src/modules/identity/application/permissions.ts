export const portalRoles = ["super_admin", "membership_admin", "financial_admin", "content_admin", "reviewer", "viewer"] as const;
export type PortalRole = (typeof portalRoles)[number];

export const portalPermissions = [
  "dashboard:view",
  "applications:view",
  "applications:review",
  "applications:decide",
  "members:view",
  "members:create",
  "members:export",
  "resources:manage",
  "finance:manage",
  "shares:view",
  "settings:view",
  "users:manage",
] as const;
export type PortalPermission = (typeof portalPermissions)[number];

const grants: Record<PortalRole, readonly PortalPermission[]> = {
  super_admin: portalPermissions,
  membership_admin: ["dashboard:view", "applications:view", "applications:review", "applications:decide", "members:view", "members:create", "members:export", "shares:view"],
  financial_admin: ["dashboard:view", "finance:manage", "shares:view"],
  content_admin: ["dashboard:view", "resources:manage"],
  reviewer: ["dashboard:view", "applications:view", "applications:review", "members:view"],
  viewer: ["dashboard:view", "applications:view", "members:view"],
};

export type PortalActor = { id: string; name: string; email: string; role: PortalRole; roles?: PortalRole[] };

export function isPortalRole(value: unknown): value is PortalRole {
  return typeof value === "string" && portalRoles.includes(value as PortalRole);
}

export function hasPermission(actor: PortalActor, permission: PortalPermission) {
  return (actor.roles ?? [actor.role]).some(role => grants[role]?.includes(permission));
}

export function roleLabel(role: PortalRole) {
  return ({ super_admin: "Super Administrator", membership_admin: "Membership Administrator", financial_admin: "Financial Administrator", content_admin: "Content Administrator", reviewer: "Application Reviewer", viewer: "Read-only User" } as const)[role];
}
