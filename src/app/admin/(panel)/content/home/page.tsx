import { getSetting } from "@/server/services/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { HOME_SECTIONS } from "@/components/admin/schemas";

export default async function HomeContent() {
  return (
    <>
      <PageHeader title="Home page" description="Edit every homepage section. Featured products are chosen on each product. Changes go live when you save." />
      <SettingsEditor settingKey="home" sections={HOME_SECTIONS} initial={await getSetting("home")} />
    </>
  );
}
