"use client";
import { useEffect, useState } from "react";
import { Upload, FileText, X, Loader2, CheckCircle2 } from "lucide-react";
import { uploadFile, errorMessage } from "@/lib/client-api";
import { cn } from "@/lib/utils";

export type ArtworkItem = { id: string; file: File; previewUrl: string | null; ticket?: string; progress: number; error?: string };

const ACCEPT = ".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps";
const PREVIEWABLE = ["image/png", "image/jpeg", "image/webp"];
const MAX = 15 * 1024 * 1024;

export function ArtworkUpload({ items, onChange, productImage, max = 3 }: { items: ArtworkItem[]; onChange: (fn: (prev: ArtworkItem[]) => ArtworkItem[]) => void; productImage?: string | null; max?: number }) {
  const [drag, setDrag] = useState(false);
  const [placement, setPlacement] = useState<"left" | "center" | "right">("left");

  useEffect(() => () => items.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl)), []); // eslint-disable-line react-hooks/exhaustive-deps

  async function add(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, max - items.length);
    for (const file of list) {
      const id = Math.random().toString(36).slice(2);
      const bad = file.size > MAX ? "File is larger than 15 MB" : undefined;
      const item: ArtworkItem = { id, file, previewUrl: PREVIEWABLE.includes(file.type) ? URL.createObjectURL(file) : null, progress: 0, error: bad };
      onChange((prev) => [...prev, item]);
      if (bad) continue;
      try {
        const ticket = await uploadFile(file, "artwork", (p) => onChange((prev) => prev.map((x) => (x.id === id ? { ...x, progress: p } : x))));
        onChange((prev) => prev.map((x) => (x.id === id ? { ...x, ticket, progress: 100 } : x)));
      } catch (e) {
        onChange((prev) => prev.map((x) => (x.id === id ? { ...x, error: errorMessage(e) } : x)));
      }
    }
  }

  const firstPreview = items.find((i) => i.previewUrl && !i.error)?.previewUrl;
  const pos = { left: "left-[58%] top-[30%]", center: "left-1/2 top-[38%] -translate-x-1/2", right: "left-[28%] top-[30%]" }[placement];

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={cn("flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition", drag ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-400 hover:bg-ink-50", items.length >= max && "pointer-events-none opacity-50")}
      >
        <Upload className="h-7 w-7 text-brand-500" />
        <span className="mt-2 text-sm font-semibold text-ink-800">Upload company logo or artwork</span>
        <span className="mt-1 text-xs text-ink-500">PNG, JPG, WEBP, SVG, PDF, AI or EPS · max 15 MB · up to {max} files</span>
        <input type="file" accept={ACCEPT} multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} data-testid="artwork-input" />
      </label>
      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 rounded-lg border border-ink-100 bg-white p-2.5">
              {i.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={i.previewUrl} alt="Uploaded artwork preview" className="h-12 w-12 rounded-md border border-ink-100 bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:12px_12px] object-contain" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-ink-50"><FileText className="h-6 w-6 text-ink-400" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{i.file.name}</p>
                {i.error ? <p className="text-xs text-red-600">{i.error}</p> : i.ticket ? (
                  <p className="flex items-center gap-1 text-xs text-green-700"><CheckCircle2 className="h-3.5 w-3.5" />Uploaded securely</p>
                ) : (
                  <div className="mt-1 h-1.5 overflow-hidden rounded bg-ink-100"><div className="h-full bg-brand-500 transition-all" style={{ width: `${i.progress}%` }} /></div>
                )}
              </div>
              {!i.ticket && !i.error && <Loader2 className="h-4 w-4 animate-spin text-ink-400" />}
              <button type="button" onClick={() => onChange((prev) => prev.filter((x) => x.id !== i.id))} className="rounded p-1 text-ink-400 hover:bg-ink-50 hover:text-red-600" aria-label={`Remove ${i.file.name}`}><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {firstPreview && productImage && (
        <div className="mt-4 rounded-xl border border-ink-100 bg-ink-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Logo placement preview</p>
            <div className="flex gap-1">
              {(["left", "center", "right"] as const).map((p) => (
                <button key={p} type="button" onClick={() => setPlacement(p)} className={cn("rounded px-2 py-1 text-xs font-medium capitalize", placement === p ? "bg-ink-900 text-white" : "bg-white text-ink-600")}>{p === "center" ? "Centre" : `${p} chest`}</button>
              ))}
            </div>
          </div>
          <div className="relative mx-auto aspect-square max-w-[260px] overflow-hidden rounded-lg bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={productImage} alt="Product" className="h-full w-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={firstPreview} alt="Your logo" className={cn("absolute w-[18%] object-contain drop-shadow transition-all", pos)} />
          </div>
          <p className="mt-2 text-center text-[11px] text-ink-500">Visual guide only — final placement is confirmed with your account manager.</p>
        </div>
      )}
    </div>
  );
}
