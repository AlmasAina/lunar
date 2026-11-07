import { prisma } from "@/lib/db";
import { requireAdminPage } from "@/server/auth/guard";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | Janlunar Industries", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  const newInquiries = await prisma.inquiry.count({ where: { status: "NEW" } });
  return <AdminShell user={admin} newInquiries={newInquiries}>{children}</AdminShell>;
}
