"use client";
import { useCallback, useEffect, useState } from "react";
import { X, Upload, Loader2, Search, Film, Check } from "lucide-react";
import { api, errorMessage, uploadFile } from "@/lib/client-api";
import { cn } from "@/lib/utils";

export type MediaItem = { id: string; url: string; filename: string; mimeType: string; alt: string; size: number };

export async function uploadToLibrary(file: File, onProgress?: (p: number) => void): Promise<MediaItem> {
  const ticket = await uploadFile(file, "media", onProgress);
  return api<MediaItem>("/api/admin/media", { body: { ticket, alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") } });
}

export function MediaPicker({ kind = "image", multiple, onSelect, onSelectMany, onClose }: { kind?: "image" | "video" | "any"; multiple?: boolean; onSelect?: (m: MediaItem) => void; onSelectMany?: (m: MediaItem[]) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [uploading, setUploading] = useState<{ name: string; pct: number }[]>([]);
  const [err, setErr] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await api<MediaItem[]>(`/api/admin/media?type=${kind === "any" ? "" : kind}&q=${encodeURIComponent(q)}`)); } catch (e) { setErr(errorMessage(e)); }
    setLoading(false);
  }, [kind, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setErr("");
    for (const f of Array.from(files)) {
      setUploading((u) => [...u, { name: f.name, pct: 0 }]);
      try {
        const m = await uploadToLibrary(f, (pct) => setUploading((u) => u.map((x) => (x.name === f.name ? { ...x, pct } : x))));
        setItems((x) => [m, ...x]);
        if (multiple) setPicked((p) => [...p, m.id]);
      } catch (e) { setErr(`${f.name}: ${errorMessage(e)}`); }
      setUploading((u) => u.filter((x) => x.name !== f.name));
    }
  }

  const accept = kind === "image" ? "image/jpeg,image/png,image/webp,image/gif,image/avif" : kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*,video/mp4,video/webm,video/quicktime";
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Media library" onClick={onClose}>
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="text-lg font-bold">Media library</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 hover:bg-ink-50"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-b border-ink-100 px-5 py-3">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files…" className="input pl-9" /></div>
          <label className="btn-primary cursor-pointer"><Upload className="h-4 w-4" />Upload<input type="file" multiple accept={accept} className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} data-testid="media-upload-input" /></label>
        </div>
        {err && <p className="mx-5 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{err}</p>}
        {uploading.map((u) => <div key={u.name} className="mx-5 mt-3 text-xs"><span>{u.name}</span><div className="mt-1 h-1.5 rounded bg-ink-100"><div className="h-full rounded bg-brand-500" style={{ width: `${u.pct}%` }} /></div></div>)}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-ink-400" /></div> : items.length === 0 ? (
            <p className="py-16 text-center text-sm text-ink-500">No files yet. Upload your first file.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((m) => {
                const sel = picked.includes(m.id);
                return (
                  <button key={m.id} type="button" onClick={() => (multiple ? setPicked((p) => (sel ? p.filter((x) => x !== m.id) : [...p, m.id])) : onSelect?.(m))}
                    className={cn("group relative aspect-square overflow-hidden rounded-xl border-2 bg-ink-100 text-left", sel ? "border-brand-500" : "border-transparent hover:border-brand-300")} title={m.filename} data-testid="media-item">
                    {m.mimeType.startsWith("video/") ? (
                      <span className="flex h-full flex-col items-center justify-center gap-1 bg-ink-900 text-white"><Film className="h-7 w-7 text-brand-400" /><span className="px-2 text-center text-[10px]">{m.filename}</span></span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={m.alt} className="h-full w-full object-cover" loading="lazy" />
                    )}
                    {sel && <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white"><Check className="h-4 w-4" /></span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {multiple && (
          <div className="flex items-center justify-between border-t border-ink-100 px-5 py-3">
            <span className="text-sm text-ink-500">{picked.length} selected</span>
            <button className="btn-primary" disabled={!picked.length} onClick={() => onSelectMany?.(picked.map((id) => items.find((i) => i.id === id)!).filter(Boolean))} data-testid="media-insert">Add selected</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Single image field with preview + library picker. */
export function ImageField({ value, onChange, label }: { value: string; onChange: (url: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div className="flex items-center gap-3">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-xs text-ink-400">No image</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <button type="button" className="btn-outline btn-sm" onClick={() => setOpen(true)}>{value ? "Change" : "Choose image"}</button>
          {value && <button type="button" className="text-xs font-semibold text-red-600 hover:underline" onClick={() => onChange("")}>Remove</button>}
        </div>
      </div>
      {open && <MediaPicker kind="image" onClose={() => setOpen(false)} onSelect={(m) => { onChange(m.url); setOpen(false); }} />}
    </div>
  );
}
