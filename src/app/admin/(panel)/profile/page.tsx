import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProfileForm } from "@/components/admin/ProfileForm";

export default async function ProfilePage() {
  const admin = await requireAdminPage();
  return (<><PageHeader title="My profile" description={`Role: ${admin.role.replace("_", " ").toLowerCase()}`} /><ProfileForm name={admin.name} email={admin.email} /></>);
}
