import { getSetting } from "@/server/services/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { SITE_FIELDS } from "@/components/admin/schemas";

export default async function SiteContent() {
  return (
    <>
      <PageHeader title="Website content" description="Global text shown across the site: announcement bar, footer, default sharing image." />
      <SettingsEditor settingKey="site" rootFields={SITE_FIELDS} initial={await getSetting("site")} />
    </>
  );
}
