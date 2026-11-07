import { prisma } from "@/lib/db";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { UsersManager } from "@/components/admin/UsersManager";

export default async function UsersPage() {
  const admin = await requireAdminPage("SUPER_ADMIN");
  const users = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true } });
  return (<><PageHeader title="Admin users" description="Role-based access for your team." /><UsersManager selfId={admin.id} users={users.map((u) => ({ ...u, lastLoginAt: u.lastLoginAt?.toISOString() ?? null }))} /></>);
}
