"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Play, X, ImageIcon, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { videoEmbedUrl, videoThumb } from "@/lib/video";
import { LogoMark } from "@/components/ui/Logo";

type M = { id: string; type: "IMAGE" | "VIDEO"; url: string; alt: string; posterUrl: string | null; title: string | null };

export function MediaGallery({ media, name }: { media: M[]; name: string }) {
  const images = media.filter((m) => m.type === "IMAGE");
  const videos = media.filter((m) => m.type === "VIDEO");
  const [tab, setTab] = useState<"images" | "videos">(images.length ? "images" : "videos");
  const [idx, setIdx] = useState(0);
  const [vidx, setVidx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const current = images[idx];

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, images.length]);

  if (!media.length) {
    return <div className="flex aspect-square items-center justify-center rounded-3xl bg-ink-900"><LogoMark className="h-24 w-24 opacity-40" /></div>;
  }

  return (
    <div>
      {images.length > 0 && videos.length > 0 && (
        <div className="mb-4 inline-flex rounded-xl bg-ink-100 p-1" role="tablist">
          <button role="tab" aria-selected={tab === "images"} onClick={() => setTab("images")} className={cn("flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold", tab === "images" ? "bg-white shadow" : "text-ink-500")}><ImageIcon className="h-4 w-4" />Images ({images.length})</button>
          <button role="tab" aria-selected={tab === "videos"} onClick={() => setTab("videos")} className={cn("flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold", tab === "videos" ? "bg-white shadow" : "text-ink-500")} data-testid="videos-tab"><Video className="h-4 w-4" />Videos ({videos.length})</button>
        </div>
      )}

      {tab === "images" && current && (
        <>
          <div className="group relative aspect-square overflow-hidden rounded-3xl border border-ink-100 bg-ink-50">
            <Image key={current.id} src={current.url} alt={current.alt || name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="animate-fade-up object-cover" />
            <button onClick={() => setLightbox(true)} className="absolute right-4 top-4 rounded-full bg-white/90 p-2.5 shadow transition hover:bg-white" aria-label="View full screen"><Expand className="h-4 w-4" /></button>
            {images.length > 1 && (
              <>
                <button onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
                <button onClick={() => setIdx((i) => (i + 1) % images.length)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
                <span className="absolute bottom-4 left-4 rounded-full bg-ink-950/70 px-3 py-1 text-xs font-semibold text-white">{idx + 1} / {images.length}</span>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3" role="list" aria-label="Image thumbnails">
              {images.map((m, i) => (
                <button key={m.id} onClick={() => setIdx(i)} aria-label={`Show image ${i + 1}`} aria-current={i === idx} className={cn("relative aspect-square overflow-hidden rounded-xl border-2 transition", i === idx ? "border-brand-500" : "border-transparent opacity-70 hover:opacity-100")}>
                  <Image src={m.url} alt="" fill sizes="100px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "videos" && videos[vidx] && (
        <>
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-black" data-testid="video-player">
            {videoEmbedUrl(videos[vidx].url) ? (
              <iframe key={videos[vidx].id} src={videoEmbedUrl(videos[vidx].url)!} title={videos[vidx].title || `${name} video`} className="absolute inset-0 h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
            ) : (
              <video key={videos[vidx].id} src={videos[vidx].url} poster={videos[vidx].posterUrl || undefined} controls preload="metadata" playsInline className="absolute inset-0 h-full w-full object-contain">
                <track kind="captions" />
              </video>
            )}
          </div>
          {videos[vidx].title && <p className="mt-3 text-sm font-semibold">{videos[vidx].title}</p>}
          {videos.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {videos.map((v, i) => {
                const thumb = v.posterUrl || videoThumb(v.url);
                return (
                  <button key={v.id} onClick={() => setVidx(i)} className={cn("relative aspect-video overflow-hidden rounded-xl border-2 bg-ink-900", i === vidx ? "border-brand-500" : "border-transparent")} aria-label={`Play video ${i + 1}${v.title ? `: ${v.title}` : ""}`}>
                    {thumb && <Image src={thumb} alt="" fill sizes="200px" className="object-cover opacity-70" unoptimized />}
                    <Play className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 fill-white text-white" />
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {lightbox && current && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/95 p-4" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={() => setLightbox(false)}>
          <button className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Close"><X className="h-6 w-6" /></button>
          <div className="relative h-[85vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={current.url} alt={current.alt || name} fill sizes="100vw" className="object-contain" />
          </div>
          {images.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + images.length) % images.length); }} className="absolute left-4 rounded-full bg-white/10 p-3 text-white" aria-label="Previous"><ChevronLeft className="h-6 w-6" /></button>
              <button onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % images.length); }} className="absolute right-4 rounded-full bg-white/10 p-3 text-white" aria-label="Next"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
