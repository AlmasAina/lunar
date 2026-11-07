import { getSetting } from "@/server/services/settings";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { WHATSAPP_FIELDS } from "@/components/admin/schemas";

export default async function WhatsAppSettings() {
  await requireAdminPage("ADMIN");
  return (
    <>
      <PageHeader title="WhatsApp" description="Floating WhatsApp button, product page “Chat on WhatsApp” and chatbot hand-off use this number (official click-to-chat links). Customers always send messages themselves." />
      <div className="max-w-3xl"><SettingsEditor settingKey="whatsapp" title="WhatsApp settings" rootFields={WHATSAPP_FIELDS} initial={await getSetting("whatsapp")} inlineSave /></div>
    </>
  );
}
