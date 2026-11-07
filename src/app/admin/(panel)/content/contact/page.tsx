import { getSetting } from "@/server/services/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { CONTACT_FIELDS, SOCIAL_FIELDS } from "@/components/admin/schemas";

export default async function ContactSettings() {
  const [contact, social] = await Promise.all([getSetting("contact"), getSetting("social")]);
  return (
    <>
      <PageHeader title="Contact information & social media" description="Used on the Contact page, header, footer, structured data, emails and the chatbot." />
      <div className="space-y-6">
        <SettingsEditor settingKey="contact" title="Contact information" rootFields={CONTACT_FIELDS} initial={contact} inlineSave />
        <SettingsEditor settingKey="social" title="Social media links" rootFields={SOCIAL_FIELDS} initial={social} inlineSave />
      </div>
    </>
  );
}
