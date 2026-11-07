"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, ArrowRight } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { useToast } from "./Toast";
import { DeleteButton } from "./RowActions";

export function RedirectManager({ items }: { items: { id: string; fromPath: string; toPath: string; statusCode: number; hits: number }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ fromPath: "", toPath: "", statusCode: 301 });
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  async function add(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErrors({});
    try { await api("/api/admin/redirects", { body: f }); setF({ fromPath: "", toPath: "", statusCode: 301 }); toast("success", "Redirect added"); router.refresh(); }
    catch (err) { setErrors((err as ApiError).fields || {}); toast("error", errorMessage(err)); }
    setBusy(false);
  }
  return (
    <div className="card p-6">
      <h2 className="font-bold">URL redirects</h2>
      <p className="mt-1 text-sm text-ink-500">Product and blog slug changes add 301 redirects automatically. Add custom redirects for old URLs here.</p>
      <form onSubmit={add} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_100px_auto]">
        <div><input className="input" placeholder="/old-path" value={f.fromPath} onChange={(e) => setF({ ...f, fromPath: e.target.value })} aria-label="From path" />{errors.fromPath && <p className="field-error">{errors.fromPath}</p>}</div>
        <div><input className="input" placeholder="/new-path or https://…" value={f.toPath} onChange={(e) => setF({ ...f, toPath: e.target.value })} aria-label="To path" />{errors.toPath && <p className="field-error">{errors.toPath}</p>}</div>
        <select className="input" value={f.statusCode} onChange={(e) => setF({ ...f, statusCode: Number(e.target.value) })} aria-label="Status code"><option value={301}>301</option><option value={302}>302</option></select>
        <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Add</button>
      </form>
      <ul className="mt-5 divide-y divide-ink-100">
        {items.length === 0 && <li className="py-6 text-center text-sm text-ink-500">No redirects yet.</li>}
        {items.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-2.5 text-sm" data-testid="redirect-row">
            <code className="truncate">{r.fromPath}</code><ArrowRight className="h-4 w-4 shrink-0 text-brand-500" /><code className="flex-1 truncate">{r.toPath}</code>
            <span className="text-xs text-ink-400">{r.statusCode} · {r.hits} hits</span>
            <DeleteButton url={`/api/admin/redirects/${r.id}`} confirmText="Delete this redirect?" label="" />
          </li>
        ))}
      </ul>
    </div>
  );
}
