import { getSetting } from "@/server/services/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { ABOUT_SECTIONS, ABOUT_EXTRA } from "@/components/admin/schemas";

export default async function AboutContent() {
  return (
    <>
      <PageHeader title="About Us page" description="All About Us content — headings, history, mission, capabilities, certifications, images, video and extra sections." />
      <SettingsEditor settingKey="about" sections={ABOUT_SECTIONS} rootFields={[ABOUT_EXTRA]} initial={await getSetting("about")} />
    </>
  );
}
