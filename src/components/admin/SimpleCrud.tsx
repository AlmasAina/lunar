"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, Pencil } from "lucide-react";
import { api, errorMessage } from "@/lib/client-api";
import { useToast } from "./Toast";
import { DeleteButton } from "./RowActions";

/** Inline list editor for small entities (blog categories, FAQs). */
export function SimpleCrud<T extends { id: string; _title: string; _subtitle?: string }>({ items, endpoint, fields, emptyValue, title }: {
  items: T[]; endpoint: string; title: string;
  fields: { key: string; label: string; type?: "text" | "textarea" | "number" | "checkbox" }[];
  emptyValue: Record<string, unknown>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const [f, setF] = useState<Record<string, unknown>>(emptyValue);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      await api(editing === "new" ? endpoint : `${endpoint}/${editing}`, { method: editing === "new" ? "POST" : "PUT", body: f });
      toast("success", "Saved"); setEditing(null); router.refresh();
    } catch (e) { toast("error", errorMessage(e)); }
    setBusy(false);
  }
  const form = (
    <div className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
      {fields.map((fd) => (
        <div key={fd.key}>
          {fd.type === "checkbox" ? (
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-500" checked={!!f[fd.key]} onChange={(e) => setF({ ...f, [fd.key]: e.target.checked })} />{fd.label}</label>
          ) : (
            <>
              <label className="label">{fd.label}</label>
              {fd.type === "textarea" ? <textarea rows={3} className="input" value={String(f[fd.key] ?? "")} onChange={(e) => setF({ ...f, [fd.key]: e.target.value })} /> : <input type={fd.type === "number" ? "number" : "text"} className="input" value={String(f[fd.key] ?? "")} onChange={(e) => setF({ ...f, [fd.key]: fd.type === "number" ? Number(e.target.value) : e.target.value })} aria-label={fd.label} />}
            </>
          )}
        </div>
      ))}
      <div className="flex gap-2"><button onClick={save} disabled={busy} className="btn-primary btn-sm" data-testid="crud-save">{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Save</button><button onClick={() => setEditing(null)} className="btn-outline btn-sm">Cancel</button></div>
    </div>
  );
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">{title}</h2>{editing !== "new" && <button onClick={() => { setEditing("new"); setF(emptyValue); }} className="btn-primary btn-sm" data-testid="crud-new"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
      {editing === "new" && <div className="mb-4">{form}</div>}
      <ul className="divide-y divide-ink-100">
        {items.length === 0 && <li className="py-8 text-center text-sm text-ink-500">Nothing here yet.</li>}
        {items.map((it) => (
          <li key={it.id} className="py-3">
            {editing === it.id ? form : (
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1"><p className="font-semibold">{it._title}</p>{it._subtitle && <p className="mt-0.5 whitespace-pre-line text-xs text-ink-500">{it._subtitle}</p>}</div>
                <button onClick={() => { setEditing(it.id); setF(Object.fromEntries(fields.map((fd) => [fd.key, (it as Record<string, unknown>)[fd.key]]))); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><Pencil className="h-3.5 w-3.5" />Edit</button>
                <DeleteButton url={`${endpoint}/${it.id}`} confirmText="Delete this item?" />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
