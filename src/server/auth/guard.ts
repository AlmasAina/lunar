import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, verifySession } from "./session";
import type { Role } from "@prisma/client";

export type AdminContext = { id: string; name: string; email: string; role: Role };

const ROLE_RANK: Record<Role, number> = { EDITOR: 1, ADMIN: 2, SUPER_ADMIN: 3 };

export function hasRole(role: Role, min: Role): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[min];
}

export async function getAdmin(): Promise<AdminContext | null> {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.adminUser.findUnique({ where: { id: session.sub } });
  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** For admin pages: redirect to login when unauthenticated. */
export async function requireAdminPage(min: Role = "EDITOR"): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (!hasRole(admin.role, min)) redirect("/admin?forbidden=1");
  return admin;
}

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

/** For admin API routes: throws HttpError 401/403. */
export async function requireAdminApi(min: Role = "EDITOR"): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, "Authentication required");
  if (!hasRole(admin.role, min)) throw new HttpError(403, "You do not have permission to perform this action");
  return admin;
}
