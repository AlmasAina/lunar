"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Eye, Plus, Trash2, X, Search, ExternalLink } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { RichTextEditor } from "./RichTextEditor";
import { MediaManager, type MediaRow } from "./MediaManager";
import { CustomizationBuilder } from "./CustomizationBuilder";
import { SeoFields } from "./SeoFields";
import { useToast } from "./Toast";
import type { CustomizationOption, SpecRow } from "@/lib/types";
import { slugify } from "@/lib/slug";

export type ProductFormValue = {
  id?: string; name: string; slug: string; sku: string; shortDescription: string; description: string; specifications: SpecRow[];
  availableQuantity: string; quantityNote: string; moq: string; unit: string; bulkInfo: string; leadTimeNote: string;
  customizationEnabled: boolean; customizationOptions: CustomizationOption[]; published: boolean; featured: boolean; sortOrder: number;
  seoTitle: string; seoDescription: string; categoryId: string; related: { id: string; name: string }[]; media: MediaRow[];
};

const SECTIONS = [["basics", "Basics"], ["media", "Images & Videos"], ["specs", "Specifications"], ["quantity", "Quantity & MOQ"], ["custom", "Customization"], ["related", "Related products"], ["seo", "SEO & URL"]] as const;

export function ProductForm({ initial, categories, siteUrl }: { initial: ProductFormValue; categories: { id: string; name: string }[]; siteUrl: string }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState<ProductFormValue>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [dirty, setDirty] = useState(false);
  const set = <K extends keyof ProductFormValue>(k: K, val: ProductFormValue[K]) => { setV((x) => ({ ...x, [k]: val })); setDirty(true); };

  useEffect(() => {
    const onBefore = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); } };
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, [dirty]);

  async function save(opts: { preview?: boolean } = {}) {
    setSaving(true); setErrors({});
    const body = {
      ...v,
      slug: v.slug || slugify(v.name),
      availableQuantity: v.availableQuantity === "" ? null : Number(v.availableQuantity),
      moq: v.moq === "" ? null : Number(v.moq),
      specifications: v.specifications.filter((s) => s.label.trim() && s.value.trim()),
      relatedIds: v.related.map((r) => r.id),
      media: v.media.map((m) => ({ type: m.type, url: m.url, alt: m.alt, title: m.title, posterUrl: m.posterUrl })),
      categoryId: v.categoryId || null,
    };
    try {
      const saved = await api<{ id: string; slug: string }>(v.id ? `/api/admin/products/${v.id}` : "/api/admin/products", { method: v.id ? "PUT" : "POST", body });
      setDirty(false);
      toast("success", v.id ? "Product saved" : "Product created");
      if (opts.preview) window.open(`/api/admin/preview?type=product&slug=${saved.slug}`, "_blank");
      if (!v.id) router.replace(`/admin/products/${saved.id}`);
      else { setV((x) => ({ ...x, slug: saved.slug })); router.refresh(); }
    } catch (e) {
      const fields = (e as ApiError).fields || {};
      setErrors(fields);
      toast("error", errorMessage(e));
    }
    setSaving(false);
  }

  const err = (k: string) => errors[k] && <p className="field-error" role="alert">{errors[k]}</p>;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <nav className="card sticky top-16 z-10 flex gap-1 overflow-x-auto p-1.5 text-sm">
          {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-lg px-3 py-1.5 font-medium text-ink-600 hover:bg-ink-50 hover:text-brand-600">{label}</a>)}
        </nav>

        <section id="basics" className="card scroll-mt-32 space-y-5 p-6">
          <h2 className="text-lg font-bold">Basics</h2>
          <div><label className="label" htmlFor="name">Product name *</label><input id="name" className="input" value={v.name} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} data-testid="product-name" />{err("name")}</div>
          <div className="grid gap-5 md:grid-cols-2">
            <div><label className="label" htmlFor="sku">SKU / model (optional)</label><input id="sku" className="input" value={v.sku} onChange={(e) => set("sku", e.target.value)} /></div>
            <div><label className="label" htmlFor="sortOrder">Display order</label><input id="sortOrder" type="number" className="input" value={v.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} /></div>
          </div>
          <div><label className="label" htmlFor="short">Short description *</label><textarea id="short" rows={2} className="input" value={v.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} maxLength={400} data-testid="product-short" /><p className="mt-1 text-xs text-ink-400">{v.shortDescription.length}/400 · shown on product cards</p>{err("shortDescription")}</div>
          <div><span className="label">Detailed description</span><RichTextEditor value={v.description} onChange={(h) => set("description", h)} placeholder="Describe materials, applications, standards and benefits…" /></div>
        </section>

        <section id="media" className="card scroll-mt-32 p-6"><h2 className="mb-5 text-lg font-bold">Images & Videos</h2><MediaManager value={v.media} onChange={(m) => set("media", m)} productName={v.name} /></section>

        <section id="specs" className="card scroll-mt-32 p-6">
          <h2 className="text-lg font-bold">Technical specifications & attributes</h2>
          <div className="mt-4 space-y-2">
            {v.specifications.map((s, i) => (
              <div key={i} className="flex gap-2" data-testid="spec-row">
                <input className="input w-2/5" placeholder="Attribute (e.g. Material)" value={s.label} onChange={(e) => set("specifications", v.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-label={`Specification ${i + 1} label`} />
                <input className="input" placeholder="Value (e.g. 65% polyester / 35% cotton)" value={s.value} onChange={(e) => set("specifications", v.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} aria-label={`Specification ${i + 1} value`} />
                <button type="button" onClick={() => set("specifications", v.specifications.filter((_, j) => j !== i))} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove specification"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => set("specifications", [...v.specifications, { label: "", value: "" }])} className="btn-outline btn-sm" data-testid="add-spec"><Plus className="h-3.5 w-3.5" />Add specification</button>
          </div>
        </section>

        <section id="quantity" className="card scroll-mt-32 p-6">
          <h2 className="text-lg font-bold">Quantity, MOQ & bulk orders</h2>
          <p className="mt-1 text-sm text-ink-500">Prices are never shown — customers request a quotation.</p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div><label className="label" htmlFor="qty">Available quantity</label><input id="qty" type="number" min={0} className="input" value={v.availableQuantity} onChange={(e) => set("availableQuantity", e.target.value)} placeholder="Leave empty if made to order" data-testid="product-qty" />{err("availableQuantity")}</div>
            <div><label className="label" htmlFor="moq">Minimum order quantity (MOQ)</label><input id="moq" type="number" min={0} className="input" value={v.moq} onChange={(e) => set("moq", e.target.value)} data-testid="product-moq" />{err("moq")}</div>
            <div><label className="label" htmlFor="unit">Unit</label><input id="unit" className="input" value={v.unit} onChange={(e) => set("unit", e.target.value)} placeholder="pcs, pairs, sets, kg…" /></div>
            <div className="md:col-span-3"><label className="label" htmlFor="qnote">Quantity note (shown when no exact quantity)</label><input id="qnote" className="input" value={v.quantityNote} onChange={(e) => set("quantityNote", e.target.value)} placeholder="e.g. Production capacity 20,000 pcs / month" /></div>
            <div className="md:col-span-2"><label className="label" htmlFor="bulk">Bulk order information</label><textarea id="bulk" rows={2} className="input" value={v.bulkInfo} onChange={(e) => set("bulkInfo", e.target.value)} placeholder="e.g. Container loads available; mixed-size cartons" /></div>
            <div><label className="label" htmlFor="lead">Lead time note</label><input id="lead" className="input" value={v.leadTimeNote} onChange={(e) => set("leadTimeNote", e.target.value)} placeholder="Confirmed on quotation" /></div>
          </div>
        </section>

        <section id="custom" className="card scroll-mt-32 p-6">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Product customization</h2><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-500" checked={v.customizationEnabled} onChange={(e) => set("customizationEnabled", e.target.checked)} />Customization available</label></div>
          <p className="mb-5 mt-1 text-sm text-ink-500">Options shown in this product&apos;s quote form. Customers can always upload a logo when customization is available.</p>
          {v.customizationEnabled && <CustomizationBuilder value={v.customizationOptions} onChange={(o) => set("customizationOptions", o)} />}
          {Object.entries(errors).filter(([k2]) => k2.startsWith("customizationOptions")).map(([k2, m]) => <p key={k2} className="field-error">{k2}: {m}</p>)}
        </section>

        <section id="related" className="card scroll-mt-32 p-6"><h2 className="text-lg font-bold">Related products</h2><p className="mb-4 mt-1 text-sm text-ink-500">Shown on the product page. If none are chosen, products from the same category are suggested.</p><RelatedPicker value={v.related} onChange={(r) => set("related", r)} excludeId={v.id} /></section>

        <section id="seo" className="card scroll-mt-32 p-6">
          <h2 className="mb-5 text-lg font-bold">SEO & URL</h2>
          <SeoFields prefix="/products" slug={v.slug} setSlug={(s) => { setSlugTouched(true); set("slug", s); }} seoTitle={v.seoTitle} setSeoTitle={(s) => set("seoTitle", s)} seoDescription={v.seoDescription} setSeoDescription={(s) => set("seoDescription", s)} fallbackTitle={v.name} fallbackDescription={v.shortDescription} siteUrl={siteUrl} errors={errors} currentSlug={initial.id ? initial.slug : undefined} />
        </section>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
        <div className="card space-y-4 p-5">
          <h2 className="font-bold">Publish</h2>
          <label className="flex items-center justify-between text-sm font-medium">Published (visible on website)<input type="checkbox" className="h-5 w-5 accent-brand-500" checked={v.published} onChange={(e) => set("published", e.target.checked)} data-testid="product-published" /></label>
          <label className="flex items-center justify-between text-sm font-medium">Featured on homepage<input type="checkbox" className="h-5 w-5 accent-brand-500" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} data-testid="product-featured" /></label>
          <div><label className="label" htmlFor="cat">Category</label><select id="cat" className="input" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} data-testid="product-category"><option value="">Uncategorised</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{err("categoryId")}</div>
          <button type="button" onClick={() => save()} disabled={saving} className="btn-primary w-full" data-testid="product-save">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{v.id ? "Save changes" : "Create product"}</button>
          <button type="button" onClick={() => save({ preview: true })} disabled={saving} className="btn-outline w-full"><Eye className="h-4 w-4" />Save & preview</button>
          {v.id && v.published && <a href={`/products/${initial.slug}`} target="_blank" className="flex items-center justify-center gap-1 text-sm font-semibold text-brand-600">View live page<ExternalLink className="h-3.5 w-3.5" /></a>}
          {dirty && <p className="text-center text-xs text-amber-700">You have unsaved changes</p>}
        </div>
        <div className="card p-5 text-xs text-ink-500"><p className="font-semibold text-ink-700">Tips</p><ul className="mt-2 list-disc space-y-1 pl-4"><li>Use descriptive alt text on every image.</li><li>Keep the SEO title under 60 characters.</li><li>Changing the URL slug keeps old links working via 301 redirect.</li></ul></div>
      </aside>
    </div>
  );
}

function RelatedPicker({ value, onChange, excludeId }: { value: { id: string; name: string }[]; onChange: (v: { id: string; name: string }[]) => void; excludeId?: string }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const t = setTimeout(async () => { try { setResults(await api(`/api/admin/products?q=${encodeURIComponent(q)}`)); } catch {} }, 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">{value.map((r) => <span key={r.id} className="chip">{r.name}<button type="button" onClick={() => onChange(value.filter((x) => x.id !== r.id))} aria-label={`Remove ${r.name}`}><X className="h-3 w-3" /></button></span>)}</div>
      <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input className="input pl-9" placeholder="Search products to add…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {results.length > 0 && (
        <ul className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-ink-100">
          {results.filter((r) => r.id !== excludeId && !value.some((x) => x.id === r.id)).map((r) => <li key={r.id}><button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-brand-50" onClick={() => { onChange([...value, r]); setQ(""); }}>{r.name}</button></li>)}
        </ul>
      )}
    </div>
  );
}
