"use client";
import { useState } from "react";
import { Copy, Check, Wand2 } from "lucide-react";
import { slugify } from "@/lib/slug";

export function SeoFields({ prefix, slug, setSlug, seoTitle, setSeoTitle, seoDescription, setSeoDescription, fallbackTitle, fallbackDescription, siteUrl, errors, currentSlug }: {
  prefix: "/products" | "/blogs"; slug: string; setSlug: (s: string) => void; seoTitle: string; setSeoTitle: (s: string) => void;
  seoDescription: string; setSeoDescription: (s: string) => void; fallbackTitle: string; fallbackDescription: string; siteUrl: string; errors: Record<string, string>; currentSlug?: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = `${siteUrl}${prefix}/${slug || slugify(fallbackTitle) || "…"}`;
  const t = seoTitle || `${fallbackTitle} | Janlunar Industries`;
  const d = seoDescription || fallbackDescription;
  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="slug">URL slug</label>
        <div className="flex gap-2">
          <div className="flex flex-1 items-center rounded-lg border border-ink-200 bg-ink-50 pl-3 text-sm text-ink-500 focus-within:border-brand-500">
            <span className="hidden whitespace-nowrap sm:inline">{prefix}/</span>
            <input id="slug" className="w-full rounded-r-lg border-0 bg-white px-2 py-2.5 text-ink-900 focus:outline-none" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-"))} placeholder={slugify(fallbackTitle)} data-testid="slug-input" />
          </div>
          <button type="button" className="btn-outline btn-sm" onClick={() => setSlug(slugify(fallbackTitle))} title="Generate from name"><Wand2 className="h-4 w-4" /></button>
        </div>
        {errors.slug && <p className="field-error">{errors.slug}</p>}
        {currentSlug && slug && slug !== currentSlug && <p className="mt-1 text-xs text-amber-700">Changing the slug creates a permanent 301 redirect from {prefix}/{currentSlug}.</p>}
        <div className="mt-2 flex items-center gap-2 text-xs text-ink-500">
          <span className="truncate" data-testid="permalink">{url}</span>
          <button type="button" onClick={async () => { await navigator.clipboard?.writeText(url).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="shrink-0 rounded p-1 hover:bg-ink-100" aria-label="Copy link">{copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}</button>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="seoTitle">SEO title <span className="font-normal text-ink-400">({(seoTitle || "").length}/60 recommended)</span></label>
        <input id="seoTitle" className="input" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={`${fallbackTitle} | Janlunar Industries`} maxLength={120} />
      </div>
      <div>
        <label className="label" htmlFor="seoDesc">Meta description <span className="font-normal text-ink-400">({(seoDescription || "").length}/160 recommended)</span></label>
        <textarea id="seoDesc" rows={3} className="input" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder={fallbackDescription} maxLength={320} />
      </div>
      <div className="rounded-xl border border-ink-100 bg-white p-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Search result preview</p>
        <p className="truncate text-xs text-green-800">{url}</p>
        <p className="truncate text-lg text-[#1a0dab]">{t}</p>
        <p className="line-clamp-2 text-sm text-ink-600">{d}</p>
      </div>
    </div>
  );
}
