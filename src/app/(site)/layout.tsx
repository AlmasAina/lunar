import { draftMode } from "next/headers";
import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ScrollProgress } from "@/components/ui/Motion";
import { FloatingActions } from "@/components/site/FloatingActions";
import { JsonLd } from "@/components/ui/JsonLd";
import { cachedSettings, cachedCategories } from "@/server/cached";
import { organizationLd, websiteLd } from "@/server/seo/jsonld";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, categories, draft] = await Promise.all([
    cachedSettings(["site", "contact", "social", "whatsapp", "chatbot", "seo"]),
    cachedCategories(),
    draftMode(),
  ]);
  const cats = categories.map((c) => ({ name: c.name, slug: c.slug, productCount: c.productCount }));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      {draft.isEnabled && (
        <div className="sticky top-0 z-[70] flex items-center justify-center gap-3 bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
          Preview mode — unpublished content is visible to you only.
          <Link href="/admin" className="underline">Back to admin</Link>
        </div>
      )}
      <Header categories={cats} announcement={s.site.showAnnouncement ? s.site.announcement : ""} phone={s.contact.phone} email={s.contact.email} />
      <ScrollProgress />
      <main id="main" className="animate-page-in">{children}</main>
      <Footer about={s.site.footerAbout} contact={s.contact} social={s.social} categories={cats} />
      <FloatingActions
        chatEnabled={s.chatbot.enabled} welcome={s.chatbot.welcomeMessage} suggestions={s.chatbot.suggestedQuestions}
        whatsappEnabled={s.whatsapp.enabled} whatsappNumber={s.whatsapp.number} whatsappMessage={s.whatsapp.defaultMessage}
      />
      <JsonLd data={organizationLd(s.contact, s.social, s.seo.defaultDescription)} />
      <JsonLd data={websiteLd()} />
    </>
  );
}
