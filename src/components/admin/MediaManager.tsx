"use client";
import { useState } from "react";
import { GripVertical, Trash2, ChevronUp, ChevronDown, ImagePlus, Film, Link2 } from "lucide-react";
import { MediaPicker } from "./MediaPicker";
import { videoEmbedUrl } from "@/lib/video";
import { cn } from "@/lib/utils";

export type MediaRow = { key: string; type: "IMAGE" | "VIDEO"; url: string; alt: string; title: string | null; posterUrl: string | null };

const k = () => Math.random().toString(36).slice(2);

function List({ rows, setRows, type }: { rows: MediaRow[]; setRows: (r: MediaRow[]) => void; type: "IMAGE" | "VIDEO" }) {
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => { if (to < 0 || to >= rows.length) return; const a = [...rows]; const [x] = a.splice(from, 1); a.splice(to, 0, x); setRows(a); };
  const update = (i: number, patch: Partial<MediaRow>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <ul className="space-y-2" data-testid={type === "IMAGE" ? "image-list" : "video-list"}>
      {rows.map((r, i) => (
        <li key={r.key} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}
          className={cn("flex items-center gap-3 rounded-xl border bg-white p-2.5", drag === i ? "border-brand-500 opacity-60" : "border-ink-100")}>
          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-ink-300" />
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ink-900">
            {type === "IMAGE" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.url} alt="" className="h-full w-full object-cover" />
            ) : <span className="flex h-full items-center justify-center"><Film className="h-6 w-6 text-brand-400" /></span>}
            {i === 0 && type === "IMAGE" && <span className="absolute bottom-0 left-0 right-0 bg-brand-500 text-center text-[9px] font-bold text-white">MAIN</span>}
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            {type === "IMAGE" ? (
              <input className="input py-1.5 text-xs" placeholder="Alt text (describe the image for SEO & accessibility)" value={r.alt} onChange={(e) => update(i, { alt: e.target.value })} aria-label={`Alt text for image ${i + 1}`} />
            ) : (
              <>
                <input className="input py-1.5 text-xs" placeholder="Video title" value={r.title || ""} onChange={(e) => update(i, { title: e.target.value })} aria-label={`Title for video ${i + 1}`} />
                <p className="truncate text-[11px] text-ink-400">{videoEmbedUrl(r.url) ? "Embedded: " : "File: "}{r.url}</p>
              </>
            )}
          </div>
          <div className="flex shrink-0 flex-col">
            <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded p-0.5 hover:bg-ink-100 disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === rows.length - 1} className="rounded p-0.5 hover:bg-ink-100 disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
        </li>
      ))}
    </ul>
  );
}

export function MediaManager({ value, onChange, productName }: { value: MediaRow[]; onChange: (v: MediaRow[]) => void; productName: string }) {
  const [picker, setPicker] = useState<"image" | "video" | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [urlErr, setUrlErr] = useState("");
  const images = value.filter((m) => m.type === "IMAGE");
  const videos = value.filter((m) => m.type === "VIDEO");
  const setImages = (r: MediaRow[]) => onChange([...r, ...videos]);
  const setVideos = (r: MediaRow[]) => onChange([...images, ...r]);

  function addVideoUrl() {
    const u = videoUrl.trim();
    if (!videoEmbedUrl(u) && !/^https?:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$/i.test(u)) { setUrlErr("Enter a YouTube, Vimeo or direct .mp4/.webm URL"); return; }
    setVideos([...videos, { key: k(), type: "VIDEO", url: u, alt: "", title: "", posterUrl: null }]);
    setVideoUrl(""); setUrlErr("");
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Images <span className="text-sm font-normal text-ink-400">({images.length}) — drag to reorder, first image is the main image</span></h3><button type="button" onClick={() => setPicker("image")} className="btn-outline btn-sm" data-testid="add-images"><ImagePlus className="h-4 w-4" />Add images</button></div>
        {images.length ? <List rows={images} setRows={setImages} type="IMAGE" /> : <p className="rounded-xl border border-dashed border-ink-200 py-8 text-center text-sm text-ink-500">No images yet. Upload as many as you need.</p>}
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Videos <span className="text-sm font-normal text-ink-400">({videos.length})</span></h3><button type="button" onClick={() => setPicker("video")} className="btn-outline btn-sm" data-testid="add-videos"><Film className="h-4 w-4" />Upload / choose videos</button></div>
        <div className="mb-3 flex gap-2">
          <div className="relative flex-1"><Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="…or paste a YouTube / Vimeo / MP4 URL" className="input pl-9" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addVideoUrl(); } }} /></div>
          <button type="button" onClick={addVideoUrl} className="btn-dark btn-sm">Add URL</button>
        </div>
        {urlErr && <p className="field-error mb-2">{urlErr}</p>}
        {videos.length ? <List rows={videos} setRows={setVideos} type="VIDEO" /> : <p className="rounded-xl border border-dashed border-ink-200 py-6 text-center text-sm text-ink-500">No videos yet.</p>}
      </div>
      {picker && (
        <MediaPicker kind={picker} multiple onClose={() => setPicker(null)} onSelectMany={(items) => {
          const rows = items.map((m) => ({ key: k(), type: picker === "image" ? ("IMAGE" as const) : ("VIDEO" as const), url: m.url, alt: m.alt || productName, title: picker === "video" ? m.filename : null, posterUrl: null }));
          if (picker === "image") setImages([...images, ...rows]); else setVideos([...videos, ...rows]);
          setPicker(null);
        }} />
      )}
    </div>
  );
}
