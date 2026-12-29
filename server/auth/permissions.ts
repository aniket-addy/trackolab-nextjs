import { NextResponse } from "next/server";
import { AdminRoleName, getSession, SessionPayload } from "./session";

export type Permission =
  | "dashboard:read"
  | "pages:read"
  | "pages:write"
  | "cms:read"
  | "cms:write"
  | "products:read"
  | "products:write"
  | "services:read"
  | "services:write"
  | "blog:read"
  | "blog:write"
  | "leads:read"
  | "leads:write"
  | "leads:delete"
  | "forms:read"
  | "forms:write"
  | "media:read"
  | "media:write"
  | "payments:read"
  | "payments:write"
  | "email:read"
  | "email:write"
  | "settings:read"
  | "settings:write"
  | "seo:read"
  | "seo:write"
  | "users:read"
  | "users:write"
  | "logs:read"
  | "backups:read"
  | "backups:write";

export const ROLE_PERMISSIONS: Record<AdminRoleName, Permission[]> = {
  super_admin: [
    "dashboard:read",
    "pages:read", "pages:write",
    "cms:read", "cms:write",
    "products:read", "products:write",
    "services:read", "services:write",
    "blog:read", "blog:write",
    "leads:read", "leads:write", "leads:delete",
    "forms:read", "forms:write",
    "media:read", "media:write",
    "payments:read", "payments:write",
    "email:read", "email:write",
    "settings:read", "settings:write",
    "seo:read", "seo:write",
    "users:read", "users:write",
    "logs:read",
    "backups:read", "backups:write",
  ],
  admin: [
    "dashboard:read",
    "pages:read", "pages:write",
    "cms:read", "cms:write",
    "products:read", "products:write",
    "services:read", "services:write",
    "blog:read", "blog:write",
    "leads:read", "leads:write", "leads:delete",
    "forms:read", "forms:write",
    "media:read", "media:write",
    "payments:read",
    "email:read", "email:write",
    "settings:read", "settings:write",
    "seo:read", "seo:write",
    "users:read",
    "logs:read",
    "backups:read",
  ],
  editor: [
    "dashboard:read",
    "pages:read", "pages:write",
    "cms:read", "cms:write",
    "products:read", "products:write",
    "services:read", "services:write",
    "blog:read", "blog:write",
    "media:read", "media:write",
    "seo:read", "seo:write",
  ],
  sales_manager: [
    "dashboard:read",
    "leads:read", "leads:write",
    "forms:read",
    "products:read",
    "services:read",
  ],
  viewer: [
    "dashboard:read",
    "pages:read",
    "cms:read",
    "products:read",
    "services:read",
    "blog:read",
    "leads:read",
    "forms:read",
    "media:read",
  ],
};

export function hasPermission(session: SessionPayload, permission: Permission): boolean {
  if (session.role === "super_admin") return true;
  const rolePerms = ROLE_PERMISSIONS[session.role] || [];
  return rolePerms.includes(permission) || session.permissions.includes(permission);
}

export async function requireAuth(
  permission?: Permission
): Promise<{ session: SessionPayload; error?: never } | { session?: never; error: NextResponse }> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (permission && !hasPermission(session, permission)) {
    return {
      error: NextResponse.json(
        { error: "You do not have permission to perform this action" },
        { status: 403 }
      ),
    };
  }
  return { session };
}
