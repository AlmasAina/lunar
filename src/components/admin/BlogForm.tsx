"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Eye, ExternalLink } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { RichTextEditor } from "./RichTextEditor";
import { ImageField } from "./MediaPicker";
import { SeoFields } from "./SeoFields";
import { useToast } from "./Toast";
import { slugify } from "@/lib/slug";

export type BlogFormValue = {
  id?: string; title: string; slug: string; excerpt: string; content: string; featuredImage: string; featuredImageAlt: string; authorName: string;
  status: "DRAFT" | "PUBLISHED"; publishedAt: string; seoTitle: string; seoDescription: string; categoryIds: string[];
};

export function BlogForm({ initial, categories, siteUrl }: { initial: BlogFormValue; categories: { id: string; name: string }[]; siteUrl: string }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const set = <K extends keyof BlogFormValue>(k: K, val: BlogFormValue[K]) => setV((x) => ({ ...x, [k]: val }));
  const scheduled = v.status === "PUBLISHED" && v.publishedAt && new Date(v.publishedAt) > new Date();

  async function save(preview = false) {
    setSaving(true); setErrors({});
    try {
      const saved = await api<{ id: string; slug: string }>(v.id ? `/api/admin/blogs/${v.id}` : "/api/admin/blogs", {
        method: v.id ? "PUT" : "POST",
        body: { ...v, slug: v.slug || slugify(v.title), publishedAt: v.publishedAt ? new Date(v.publishedAt).toISOString() : null },
      });
      toast("success", scheduled ? "Post scheduled" : v.status === "PUBLISHED" ? "Post published" : "Draft saved");
      if (preview) window.open(`/api/admin/preview?type=blog&slug=${saved.slug}`, "_blank");
      if (!v.id) router.replace(`/admin/blogs/${saved.id}`); else router.refresh();
    } catch (e) { setErrors((e as ApiError).fields || {}); toast("error", errorMessage(e)); }
    setSaving(false);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="card space-y-5 p-6">
          <div><label className="label" htmlFor="title">Title *</label><input id="title" className="input text-lg font-semibold" value={v.title} onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} data-testid="blog-title" />{errors.title && <p className="field-error">{errors.title}</p>}</div>
          <div><label className="label" htmlFor="excerpt">Excerpt</label><textarea id="excerpt" rows={2} className="input" value={v.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Auto-generated from content when empty" maxLength={500} /></div>
          <div><span className="label">Content</span><RichTextEditor value={v.content} onChange={(h) => set("content", h)} minHeight={360} placeholder="Write your article…" /></div>
        </section>
        <section className="card p-6"><h2 className="mb-5 text-lg font-bold">SEO & URL</h2>
          <SeoFields prefix="/blogs" slug={v.slug} setSlug={(s) => { setSlugTouched(true); set("slug", s); }} seoTitle={v.seoTitle} setSeoTitle={(s) => set("seoTitle", s)} seoDescription={v.seoDescription} setSeoDescription={(s) => set("seoDescription", s)} fallbackTitle={v.title} fallbackDescription={v.excerpt} siteUrl={siteUrl} errors={errors} currentSlug={initial.id ? initial.slug : undefined} />
        </section>
      </div>
      <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
        <div className="card space-y-4 p-5">
          <h2 className="font-bold">Publish</h2>
          <div><label className="label" htmlFor="status">Status</label><select id="status" className="input" value={v.status} onChange={(e) => set("status", e.target.value as BlogFormValue["status"])} data-testid="blog-status"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published / Scheduled</option></select></div>
          <div><label className="label" htmlFor="pubAt">Publish date & time</label><input id="pubAt" type="datetime-local" className="input" value={v.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} data-testid="blog-date" /><p className="mt-1 text-xs text-ink-500">{scheduled ? "Will go live automatically at this time." : "Leave empty to publish immediately. A future date schedules the post."}</p></div>
          <div><label className="label" htmlFor="author">Author</label><input id="author" className="input" value={v.authorName} onChange={(e) => set("authorName", e.target.value)} /></div>
          <div>
            <span className="label">Categories</span>
            <div className="max-h-44 space-y-1.5 overflow-y-auto">{categories.map((c) => <label key={c.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-500" checked={v.categoryIds.includes(c.id)} onChange={(e) => set("categoryIds", e.target.checked ? [...v.categoryIds, c.id] : v.categoryIds.filter((x) => x !== c.id))} />{c.name}</label>)}</div>
            {!categories.length && <p className="text-xs text-ink-500">Create categories under Blog Categories.</p>}
          </div>
          <ImageField label="Featured image" value={v.featuredImage} onChange={(u) => set("featuredImage", u)} />
          <div><label className="label" htmlFor="fia">Featured image alt text</label><input id="fia" className="input" value={v.featuredImageAlt} onChange={(e) => set("featuredImageAlt", e.target.value)} /></div>
          <button onClick={() => save()} disabled={saving} className="btn-primary w-full" data-testid="blog-save">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{v.status === "DRAFT" ? "Save draft" : scheduled ? "Schedule" : "Publish"}</button>
          <button onClick={() => save(true)} disabled={saving} className="btn-outline w-full"><Eye className="h-4 w-4" />Save & preview</button>
          {v.id && <a href={`/blogs/${initial.slug}`} target="_blank" className="flex items-center justify-center gap-1 text-sm font-semibold text-brand-600">View live<ExternalLink className="h-3.5 w-3.5" /></a>}
        </div>
      </aside>
    </div>
  );
}
