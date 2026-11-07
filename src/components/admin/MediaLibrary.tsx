"use client";
import { useEffect, useState } from "react";
import { Upload, Copy, Trash2, Film, Loader2, Check } from "lucide-react";
import { api, errorMessage } from "@/lib/client-api";
import { uploadToLibrary, type MediaItem } from "./MediaPicker";
import { useToast } from "./Toast";

export function MediaLibrary() {
  const toast = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");
  const [uploads, setUploads] = useState<{ name: string; pct: number }[]>([]);
  const [copied, setCopied] = useState("");
  useEffect(() => { setLoading(true); api<MediaItem[]>(`/api/admin/media?type=${type}`).then(setItems).catch((e) => toast("error", errorMessage(e))).finally(() => setLoading(false)); }, [type, toast]);

  async function onFiles(files: FileList | null) {
    for (const f of Array.from(files || [])) {
      setUploads((u) => [...u, { name: f.name, pct: 0 }]);
      try { const m = await uploadToLibrary(f, (pct) => setUploads((u) => u.map((x) => (x.name === f.name ? { ...x, pct } : x)))); setItems((x) => [m, ...x]); toast("success", `${f.name} uploaded`); }
      catch (e) { toast("error", `${f.name}: ${errorMessage(e)}`); }
      setUploads((u) => u.filter((x) => x.name !== f.name));
    }
  }
  async function saveAlt(m: MediaItem, alt: string) { try { await api(`/api/admin/media/${m.id}`, { method: "PATCH", body: { alt } }); toast("success", "Alt text saved"); } catch (e) { toast("error", errorMessage(e)); } }
  async function remove(m: MediaItem) {
    if (!confirm(`Delete ${m.filename}? Pages using it will show a placeholder.`)) return;
    try { await api(`/api/admin/media/${m.id}`, { method: "DELETE" }); setItems((x) => x.filter((i) => i.id !== m.id)); } catch (e) { toast("error", errorMessage(e)); }
  }
  return (
    <div>
      <div className="card mb-6 flex flex-wrap items-center gap-3 p-4">
        <select value={type} onChange={(e) => setType(e.target.value)} className="input w-auto"><option value="">All files</option><option value="image">Images</option><option value="video">Videos</option></select>
        <span className="text-sm text-ink-500">{items.length} files · images up to 10 MB, videos up to 100 MB</span>
        <label className="btn-primary ml-auto cursor-pointer"><Upload className="h-4 w-4" />Upload files<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} /></label>
      </div>
      {uploads.map((u) => <div key={u.name} className="mb-2 text-xs">{u.name}<div className="mt-1 h-1.5 rounded bg-ink-100"><div className="h-full rounded bg-brand-500" style={{ width: `${u.pct}%` }} /></div></div>)}
      {loading ? <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {items.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              <div className="aspect-square bg-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.mimeType.startsWith("video/") ? <div className="flex h-full items-center justify-center bg-ink-900"><Film className="h-10 w-10 text-brand-400" /></div> : <img src={m.url} alt={m.alt} className="h-full w-full object-cover" loading="lazy" />}
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-semibold" title={m.filename}>{m.filename}</p>
                <input defaultValue={m.alt} onBlur={(e) => e.target.value !== m.alt && saveAlt(m, e.target.value)} className="input py-1.5 text-xs" placeholder="Alt text" aria-label="Alt text" />
                <div className="flex gap-1">
                  <button onClick={() => { navigator.clipboard?.writeText(m.url.startsWith("http") ? m.url : location.origin + m.url); setCopied(m.id); setTimeout(() => setCopied(""), 1500); }} className="flex-1 rounded-lg bg-ink-50 py-1.5 text-xs font-semibold hover:bg-ink-100">{copied === m.id ? <Check className="mx-auto h-3.5 w-3.5" /> : <span className="flex items-center justify-center gap-1"><Copy className="h-3.5 w-3.5" />URL</span>}</button>
                  <button onClick={() => remove(m)} className="rounded-lg px-2 text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
