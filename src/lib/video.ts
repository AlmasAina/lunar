/** Turn a YouTube/Vimeo URL into a privacy-friendly embed URL; returns null for direct video files. */
export function videoEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url, "https://x.invalid");
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") || u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.match(/\/(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {}
  return null;
}

export function videoThumb(url: string): string | null {
  const e = videoEmbedUrl(url);
  const yt = e?.match(/youtube-nocookie\.com\/embed\/([\w-]+)/)?.[1];
  return yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null;
}
