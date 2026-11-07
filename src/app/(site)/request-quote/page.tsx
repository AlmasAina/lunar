import { prisma } from "@/lib/db";
import { buildMetadata } from "@/server/seo/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { QuoteForm, type QuoteProduct } from "@/components/site/QuoteForm";
import type { CustomizationOption } from "@/lib/types";
import { ShieldCheck, Clock, Upload } from "lucide-react";

export const dynamic = "force-dynamic";
type SP = Promise<{ product?: string; qty?: string }>;

export async function generateMetadata() {
  return buildMetadata({ title: "Request a Quote", description: "Request a quotation for industrial products, custom workwear and bulk orders from Janlunar Industries. Upload your logo and specify your requirements.", path: "/request-quote" });
}

export default async function RequestQuotePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const products = await prisma.product.findMany({
    where: { published: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, moq: true, unit: true, customizationEnabled: true, customizationOptions: true, media: { where: { type: "IMAGE" }, orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } } },
  });
  const choices: QuoteProduct[] = products.map((p) => ({ ...p, customizationOptions: (p.customizationOptions as CustomizationOption[]) || [], image: p.media[0]?.url || null }));
  const selected = sp.product ? choices.find((c) => c.slug === sp.product) : undefined;
  return (
    <>
      <PageHero eyebrow="RFQ" title="Request a Quote" subtitle="Tell us what you need. Every quotation is tailored to your quantity, materials and branding.">
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "Request a Quote" }]} />
      </PageHero>
      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="rounded-3xl bg-white p-6 shadow-card md:p-10">
            <QuoteForm key={selected?.id || "none"} product={selected} productChoices={selected ? [] : choices} initialQuantity={Number(sp.qty) || undefined} />
          </div>
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {[{ icon: Clock, t: "Fast response", d: "Most quotations are prepared within one business day." }, { icon: Upload, t: "Upload artwork", d: "Attach logos in PNG, JPG, SVG, PDF, AI or EPS." }, { icon: ShieldCheck, t: "Confidential", d: "Your files and requirements are stored securely and only seen by our team." }].map((x) => (
              <div key={x.t} className="flex gap-4 rounded-2xl border border-ink-100 p-5"><x.icon className="h-6 w-6 shrink-0 text-brand-500" /><div><p className="font-bold">{x.t}</p><p className="text-sm text-ink-500">{x.d}</p></div></div>
            ))}
          </aside>
        </div>
      </section>
    </>
  );
}
