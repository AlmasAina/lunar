"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Loader2, X } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { useToast } from "./Toast";
import { DeleteButton } from "./RowActions";
import { ImageField } from "./MediaPicker";

type Cat = { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number; seoTitle: string | null; seoDescription: string | null; count: number };
const empty = { name: "", slug: "", description: "", image: "", sortOrder: 0, seoTitle: "", seoDescription: "" };

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const open = (c?: Cat) => { setEditing(c?.id || "new"); setErrors({}); setF(c ? { name: c.name, slug: c.slug, description: c.description || "", image: c.image || "", sortOrder: c.sortOrder, seoTitle: c.seoTitle || "", seoDescription: c.seoDescription || "" } : empty); };
  async function save() {
    setBusy(true);
    try {
      await api(editing === "new" ? "/api/admin/categories" : `/api/admin/categories/${editing}`, { method: editing === "new" ? "POST" : "PUT", body: f });
      toast("success", "Category saved"); setEditing(null); router.refresh();
    } catch (e) { setErrors((e as ApiError).fields || {}); toast("error", errorMessage(e)); }
    setBusy(false);
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="card divide-y divide-ink-100">
        {categories.length === 0 && <p className="p-10 text-center text-sm text-ink-500">No categories yet.</p>}
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-4 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.image ? <img src={c.image} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <span className="h-12 w-12 rounded-lg bg-ink-100" />}
            <div className="min-w-0 flex-1"><p className="font-semibold">{c.name}</p><p className="text-xs text-ink-400">/products/category/{c.slug} · {c.count} products</p></div>
            <button onClick={() => open(c)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><Pencil className="h-3.5 w-3.5" />Edit</button>
            <DeleteButton url={`/api/admin/categories/${c.id}`} confirmText={`Delete category “${c.name}”? Its products stay but become uncategorised.`} />
          </div>
        ))}
      </div>
      <div>
        {editing ? (
          <div className="card space-y-4 p-5">
            <div className="flex items-center justify-between"><h2 className="font-bold">{editing === "new" ? "New category" : "Edit category"}</h2><button onClick={() => setEditing(null)} aria-label="Close"><X className="h-5 w-5" /></button></div>
            <div><label className="label" htmlFor="cn">Name *</label><input id="cn" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} data-testid="category-name" />{errors.name && <p className="field-error">{errors.name}</p>}</div>
            <div><label className="label" htmlFor="cs">Slug</label><input id="cs" className="input" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase() })} placeholder="auto-generated" />{errors.slug && <p className="field-error">{errors.slug}</p>}</div>
            <div><label className="label" htmlFor="cd">Description</label><textarea id="cd" rows={3} className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
            <ImageField label="Image" value={f.image} onChange={(image) => setF({ ...f, image })} />
            <div><label className="label" htmlFor="co">Display order</label><input id="co" type="number" className="input" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} /></div>
            <div><label className="label" htmlFor="cst">SEO title</label><input id="cst" className="input" value={f.seoTitle} onChange={(e) => setF({ ...f, seoTitle: e.target.value })} /></div>
            <div><label className="label" htmlFor="csd">Meta description</label><textarea id="csd" rows={2} className="input" value={f.seoDescription} onChange={(e) => setF({ ...f, seoDescription: e.target.value })} /></div>
            <button onClick={save} disabled={busy} className="btn-primary w-full" data-testid="category-save">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save category</button>
          </div>
        ) : <button onClick={() => open()} className="btn-primary w-full" data-testid="new-category"><Plus className="h-4 w-4" />New category</button>}
      </div>
    </div>
  );
}
