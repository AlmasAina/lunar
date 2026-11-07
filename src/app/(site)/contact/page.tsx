import Link from "next/link";
import { Mail, Phone, MapPin, Clock, FileText } from "lucide-react";
import { Linkedin, Facebook, Instagram, Youtube, Twitter } from "@/components/ui/SocialIcons";
import { cachedSettings } from "@/server/cached";
import { buildMetadata } from "@/server/seo/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContactForm } from "@/components/site/ContactForm";
import { WhatsAppFloating } from "@/components/site/WhatsAppButton";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbLd } from "@/server/seo/jsonld";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildMetadata({ title: "Contact Us", description: "Contact Janlunar Industries for product information, custom manufacturing and bulk quotations.", path: "/contact" });
}

export default async function ContactPage() {
  const { contact: c, social, whatsapp } = await cachedSettings(["contact", "social", "whatsapp"]);
  const socials = [
    { href: social.linkedin, icon: Linkedin, label: "LinkedIn" }, { href: social.facebook, icon: Facebook, label: "Facebook" },
    { href: social.instagram, icon: Instagram, label: "Instagram" }, { href: social.x, icon: Twitter, label: "X" }, { href: social.youtube, icon: Youtube, label: "YouTube" },
  ].filter((s) => s.href);
  const cards = [
    c.phone && { icon: Phone, label: "Phone", value: c.phone, href: `tel:${c.phone.replace(/[^\d+]/g, "")}` },
    c.email && { icon: Mail, label: "General email", value: c.email, href: `mailto:${c.email}` },
    c.salesEmail && { icon: Mail, label: "Sales & quotations", value: c.salesEmail, href: `mailto:${c.salesEmail}` },
    c.address && { icon: MapPin, label: "Address", value: c.address },
    c.businessHours && { icon: Clock, label: "Business hours", value: c.businessHours },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href?: string }[];
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk business" subtitle="Questions about products, customization or bulk orders? Our team responds quickly.">
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "Contact" }]} />
      </PageHero>
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-[380px_1fr]">
          <div className="space-y-4">
            {cards.map((k) => (
              <div key={k.label} className="flex gap-4 rounded-2xl border border-ink-100 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-brand-400"><k.icon className="h-5 w-5" /></span>
                <div><p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{k.label}</p>{k.href ? <a href={k.href} className="font-semibold hover:text-brand-600">{k.value}</a> : <p className="whitespace-pre-line font-semibold">{k.value}</p>}</div>
              </div>
            ))}
            {whatsapp.enabled && whatsapp.number && (
              <div className="flex items-center gap-4 rounded-2xl bg-[#25D366]/10 p-5">
                <WhatsAppFloating number={whatsapp.number} message={whatsapp.defaultMessage} className="h-12 w-12 ring-0" />
                <div><p className="font-bold">Chat with the owner</p><p className="text-sm text-ink-600">Direct WhatsApp conversation</p></div>
              </div>
            )}
            {socials.length > 0 && (
              <div className="flex gap-2 pt-2">{socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200 hover:border-brand-500 hover:text-brand-600"><s.icon className="h-5 w-5" /></a>)}</div>
            )}
          </div>
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-6 shadow-card md:p-10">
              <h2 className="text-2xl font-bold">Send us a message</h2>
              <p className="mb-6 mt-1 text-sm text-ink-500">For general questions, partnerships and support.</p>
              <ContactForm />
            </div>
            <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink-950 p-8 text-white md:flex-row md:items-center">
              <div><h2 className="flex items-center gap-2 text-xl font-bold text-white"><FileText className="h-5 w-5 text-brand-400" />Business inquiry or quotation?</h2><p className="mt-1 text-sm text-ink-300">Use our detailed RFQ form with customization options and logo upload.</p></div>
              <Link href="/request-quote" className="btn-primary shrink-0">Request a Quote</Link>
            </div>
          </div>
        </div>
      </section>
      {c.mapQuery && (
        <section className="h-[420px] w-full bg-ink-100">
          <iframe title={`Map showing ${c.companyName}`} src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&output=embed`} className="h-full w-full border-0 grayscale-[30%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      )}
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
    </>
  );
}
