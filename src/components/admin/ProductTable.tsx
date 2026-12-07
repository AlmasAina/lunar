"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, ExternalLink, Sparkles, Copy, Loader2 } from "lucide-react";
import { api, errorMessage } from "@/lib/client-api";
import { ToggleFlag, DeleteButton } from "./RowActions";
import { useToast } from "./Toast";

export type Row = { id: string; name: string; slug: string; image: string | null; category: string | null; qty: string; moq: string; published: boolean; featured: boolean; custom: boolean; media: number; updated: string };

export function ProductTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const [sel, setSel] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const all = rows.length > 0 && sel.length === rows.length;

  async function bulk(action: string) {
    if (action === "delete" && !confirm(`Delete ${sel.length} products permanently?`)) return;
    setBusy(true);
    try { const r = await api<{ count: number }>("/api/admin/products/bulk", { body: { ids: sel, action } }); toast("success", `${r.count} products updated`); setSel([]); router.refresh(); }
    catch (e) { toast("error", errorMessage(e)); }
    setBusy(false);
  }
  async function duplicate(id: string) {
    try { const r = await api<{ id: string }>(`/api/admin/products/${id}/duplicate`, { method: "POST" }); toast("success", "Draft copy created"); router.push(`/admin/products/${r.id}`); }
    catch (e) { toast("error", errorMessage(e)); }
  }

  return (
    <>
      <div className={`sticky top-16 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-sm text-white transition-all ${sel.length ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0 h-0 py-0 mb-0"}`} data-testid="bulk-bar">
        <span className="mr-2 font-semibold">{sel.length} selected</span>
        {[["publish", "Publish"], ["unpublish", "Unpublish"], ["feature", "Feature"], ["unfeature", "Unfeature"]].map(([a, l]) => (
          <button key={a} disabled={busy} onClick={() => bulk(a)} className="rounded-lg bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20">{l}</button>
        ))}
        <button disabled={busy} onClick={() => bulk("delete")} className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold hover:bg-red-700">Delete</button>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500">
            <tr>
              <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all" className="h-4 w-4 accent-brand-500" checked={all} onChange={(e) => setSel(e.target.checked ? rows.map((r) => r.id) : [])} /></th>
              <th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Quantity / MOQ</th><th className="px-4 py-3">Published</th><th className="px-4 py-3">Featured</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-16 text-center text-ink-500">No products found. <Link href="/admin/products/new" className="font-semibold text-brand-600">Add your first product</Link>.</td></tr>}
            {rows.map((p) => (
              <tr key={p.id} className={`transition-colors hover:bg-ink-50/60 ${sel.includes(p.id) ? "bg-brand-50/50" : ""}`} data-testid="product-row">
                <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${p.name}`} className="h-4 w-4 accent-brand-500" checked={sel.includes(p.id)} onChange={(e) => setSel(e.target.checked ? [...sel, p.id] : sel.filter((x) => x !== p.id))} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.image ? <img src={p.image} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <span className="h-11 w-11 rounded-lg bg-ink-100" />}
                    <div className="min-w-0"><Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-brand-600">{p.name}</Link><p className="truncate text-xs text-ink-400">/products/{p.slug} · {p.media} media{p.custom && <> · <Sparkles className="inline h-3 w-3 text-brand-500" /> custom</>}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-600">{p.category || <span className="text-ink-400">—</span>}</td>
                <td className="px-4 py-3 text-ink-600">{p.qty}{p.moq && <span className="block text-xs text-ink-400">MOQ {p.moq}</span>}</td>
                <td className="px-4 py-3"><ToggleFlag url={`/api/admin/products/${p.id}`} field="published" value={p.published} labels={["Published — click to unpublish", "Draft — click to publish"]} /></td>
                <td className="px-4 py-3"><ToggleFlag url={`/api/admin/products/${p.id}`} field="featured" value={p.featured} labels={["Featured", "Not featured"]} /></td>
                <td className="px-4 py-3 text-xs text-ink-500">{p.updated}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/products/${p.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><Pencil className="h-3.5 w-3.5" />Edit</Link>
                    <button onClick={() => duplicate(p.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100" title="Duplicate as draft"><Copy className="h-3.5 w-3.5" />Copy</button>
                    <Link href={p.published ? `/products/${p.slug}` : `/api/admin/preview?type=product&slug=${p.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><ExternalLink className="h-3.5 w-3.5" />{p.published ? "View" : "Preview"}</Link>
                    <DeleteButton url={`/api/admin/products/${p.id}`} confirmText={`Delete “${p.name}”? This cannot be undone.`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
