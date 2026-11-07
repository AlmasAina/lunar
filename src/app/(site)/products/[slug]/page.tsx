import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { draftMode } from "next/headers";
import { Boxes, Package, Factory, Sparkles, FileText, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/server/services/products";
import { findRedirect } from "@/server/services/redirects";
import { getAdmin } from "@/server/auth/guard";
import { cachedSettings } from "@/server/cached";
import { buildMetadata } from "@/server/seo/metadata";
import { productLd, breadcrumbLd } from "@/server/seo/jsonld";
import { stripHtml, truncate } from "@/lib/sanitize";
import { siteUrl } from "@/lib/site";
import { formatNumber } from "@/lib/utils";
import { MediaGallery } from "@/components/site/MediaGallery";
import { ProductInquiry, ShareLink, WhatsAppProductButton } from "@/components/site/ProductInquiry";
import { ProductCard, quantityLabel } from "@/components/site/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";
type P = Promise<{ slug: string }>;

async function load(slug: string) {
  const draft = (await draftMode()).isEnabled;
  const preview = draft && !!(await getAdmin());
  return { product: await getProductBySlug(slug, preview), preview };
}

export async function generateMetadata({ params }: { params: P }) {
  const { slug } = await params;
  const { product: p, preview } = await load(slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  return buildMetadata({
    title: p.seoTitle || p.name,
    absoluteTitle: !!p.seoTitle,
    description: p.seoDescription || truncate(p.shortDescription, 160),
    path: `/products/${p.slug}`,
    image: p.media.find((m) => m.type === "IMAGE")?.url,
    noindex: preview && !p.published,
  });
}

export default async function ProductPage({ params }: { params: P }) {
  const { slug } = await params;
  const { product: p } = await load(slug);
  if (!p) {
    const r = await findRedirect(`/products/${slug}`);
    if (r) permanentRedirect(r.toPath);
    notFound();
  }
  const [related, { whatsapp }] = await Promise.all([getRelatedProducts(p, 4), cachedSettings(["whatsapp"])]);
  const url = siteUrl(`/products/${p.slug}`);
  const images = p.media.filter((m) => m.type === "IMAGE");
  const crumbs = [
    { name: "Home", path: "/" }, { name: "Products", path: "/products" },
    ...(p.category ? [{ name: p.category.name, path: `/products/category/${p.category.slug}` }] : []),
    { name: p.name, path: `/products/${p.slug}` },
  ];
  const quoteProduct = {
    id: p.id, name: p.name, slug: p.slug, moq: p.moq, unit: p.unit, customizationEnabled: p.customizationEnabled,
    customizationOptions: p.customizationOptions, image: images[0]?.url || null,
  };
  const facts = [
    { icon: Boxes, label: "Available quantity", value: quantityLabel(p) },
    { icon: Package, label: "Minimum order (MOQ)", value: p.moq ? `${formatNumber(p.moq)} ${p.unit}` : "Flexible — ask us" },
    { icon: Factory, label: "Bulk orders", value: p.bulkInfo || "Bulk & repeat orders welcome" },
    ...(p.leadTimeNote ? [{ icon: Clock, label: "Lead time", value: p.leadTimeNote }] : []),
  ];

  return (
    <>
      {!p.published && <div className="bg-amber-100 py-2 text-center text-sm font-semibold text-amber-900">Draft preview — this product is not published.</div>}
      <section className="border-b border-ink-100 bg-ink-50/60 py-4"><div className="container"><Breadcrumbs items={crumbs} /></div></section>

      <section className="section pt-10">
        <div className="container grid gap-12 lg:grid-cols-2">
          <MediaGallery media={p.media.map((m) => ({ id: m.id, type: m.type, url: m.url, alt: m.alt, posterUrl: m.posterUrl, title: m.title }))} name={p.name} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {p.category && <Link href={`/products/category/${p.category.slug}`} className="chip">{p.category.name}</Link>}
              {p.customizationEnabled && <span className="chip bg-ink-950 text-white"><Sparkles className="h-3 w-3 text-brand-400" />Customizable</span>}
              {p.sku && <span className="text-xs text-ink-400">SKU: {p.sku}</span>}
            </div>
            <h1 className="mt-4 text-3xl font-black md:text-5xl">{p.name}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-600">{p.shortDescription}</p>
            <dl className="mt-8 grid gap-3 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="flex gap-3 rounded-xl border border-ink-100 p-4">
                  <f.icon className="h-5 w-5 shrink-0 text-brand-500" />
                  <div><dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">{f.label}</dt><dd className="mt-0.5 text-sm font-semibold text-ink-900">{f.value}</dd></div>
                </div>
              ))}
            </dl>
            {p.customizationEnabled && p.customizationOptions.length > 0 && (
              <div className="mt-6 rounded-xl bg-brand-50 p-5">
                <p className="text-sm font-bold text-brand-800">Available customization</p>
                <ul className="mt-2 grid gap-1.5 text-sm text-ink-700 sm:grid-cols-2">
                  {p.customizationOptions.map((o) => <li key={o.id} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /><span><strong>{o.label}</strong>{o.options.length ? `: ${o.options.slice(0, 5).join(", ")}${o.options.length > 5 ? "…" : ""}` : ""}</span></li>)}
                </ul>
              </div>
            )}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a href="#quote" className="btn-primary py-3.5 text-base"><FileText className="h-5 w-5" />Request a Quote</a>
              {whatsapp.enabled && whatsapp.number ? <WhatsAppProductButton number={whatsapp.number} productName={p.name} productUrl={url} className="btn bg-[#25D366] py-3.5 text-base text-white hover:bg-[#1ebe5b]" /> : <Link href="/contact" className="btn-outline py-3.5 text-base">Contact sales</Link>}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-500">
              <ShareLink url={url} />
              <span>Pricing provided by quotation only.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold">Product description</h2>
            {p.description ? <div className="prose-brand mt-5" dangerouslySetInnerHTML={{ __html: p.description }} /> : <p className="mt-4 text-ink-500">{p.shortDescription}</p>}
          </div>
          {p.specifications.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold">Technical specifications</h2>
              <table className="mt-5 w-full overflow-hidden rounded-xl text-sm ring-1 ring-ink-100">
                <tbody>
                  {p.specifications.map((s, i) => (
                    <tr key={i} className="odd:bg-ink-50"><th scope="row" className="w-2/5 px-4 py-3 text-left font-semibold text-ink-600">{s.label}</th><td className="px-4 py-3 text-ink-900">{s.value}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section id="quote" className="scroll-mt-24 border-t border-ink-100 bg-ink-50/50 py-16 md:py-20">
        <div className="container">
          <p className="eyebrow">{p.customizationEnabled ? "Customize & Request a Quote" : "Business Inquiry"}</p>
          <h2 className="section-title mt-3">Request a quotation for {p.name}</h2>
          <p className="mt-3 max-w-2xl text-ink-500">Tell us your quantity{p.customizationEnabled ? ", customization and upload your logo" : ""}. You&apos;ll receive a reference number instantly and a tailored quotation from our team.</p>
          <div className="mt-10 rounded-3xl bg-white p-6 shadow-card md:p-10">
            <ProductInquiry product={quoteProduct} productUrl={url} whatsappNumber={whatsapp.number} whatsappEnabled={whatsapp.enabled} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="flex items-end justify-between gap-4"><h2 className="section-title">Related products</h2>{p.category && <Link href={`/products/category/${p.category.slug}`} className="hidden items-center gap-1 text-sm font-semibold text-brand-600 sm:flex">More in {p.category.name}<ArrowRight className="h-4 w-4" /></Link>}</div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
          </div>
        </section>
      )}

      <JsonLd data={productLd({ name: p.name, slug: p.slug, description: truncate(stripHtml(p.description) || p.shortDescription, 5000), images: images.map((i) => i.url), category: p.category?.name, sku: p.sku, specs: p.specifications })} />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
