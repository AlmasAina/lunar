/** File type detection by magic bytes — never trust the client-provided MIME type. */
export type FileKind = "image" | "video" | "document";

export type DetectedType = { mime: string; ext: string; kind: FileKind } | null;

export function detectFileType(buf: Uint8Array, filename = ""): DetectedType {
  const b = buf;
  const startsWith = (sig: number[], offset = 0) => sig.every((v, i) => b[offset + i] === v);
  if (startsWith([0xff, 0xd8, 0xff])) return { mime: "image/jpeg", ext: "jpg", kind: "image" };
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: "image/png", ext: "png", kind: "image" };
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { mime: "image/gif", ext: "gif", kind: "image" };
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return { mime: "image/webp", ext: "webp", kind: "image" };
  if (startsWith([0x66, 0x74, 0x79, 0x70], 4)) {
    const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
    if (brand === "avif" || brand === "avis") return { mime: "image/avif", ext: "avif", kind: "image" };
    if (brand === "qt  ") return { mime: "video/quicktime", ext: "mov", kind: "video" };
    return { mime: "video/mp4", ext: "mp4", kind: "video" };
  }
  if (startsWith([0x1a, 0x45, 0xdf, 0xa3])) return { mime: "video/webm", ext: "webm", kind: "video" };
  if (startsWith([0x25, 0x50, 0x44, 0x46])) {
    const isAi = /\.ai$/i.test(filename);
    return { mime: isAi ? "application/illustrator" : "application/pdf", ext: isAi ? "ai" : "pdf", kind: "document" };
  }
  if (startsWith([0x25, 0x21, 0x50, 0x53])) return { mime: "application/postscript", ext: "eps", kind: "document" };
  // SVG (text). Only accepted as a private artwork document, never rendered inline.
  const head = new TextDecoder().decode(b.slice(0, 512)).trimStart().toLowerCase();
  if ((head.startsWith("<?xml") || head.startsWith("<svg")) && head.includes("<svg")) {
    return { mime: "image/svg+xml", ext: "svg", kind: "document" };
  }
  return null;
}

export type UploadPurpose = "media" | "artwork";

export const PURPOSE_RULES: Record<UploadPurpose, { kinds: FileKind[]; maxBytes: () => number }> = {
  media: {
    kinds: ["image", "video"],
    maxBytes: () => Number(process.env.MAX_VIDEO_UPLOAD_BYTES || 100 * 1024 * 1024),
  },
  artwork: {
    kinds: ["image", "document"],
    maxBytes: () => Number(process.env.MAX_ARTWORK_UPLOAD_BYTES || 15 * 1024 * 1024),
  },
};

export function maxImageBytes() {
  return Number(process.env.MAX_IMAGE_UPLOAD_BYTES || 10 * 1024 * 1024);
}

export const ALLOWED_CLIENT_MIME: Record<UploadPurpose, string[]> = {
  media: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "video/mp4", "video/webm", "video/quicktime"],
  artwork: [
    "image/jpeg", "image/png", "image/webp", "image/svg+xml", "application/pdf",
    "application/postscript", "application/illustrator", "application/octet-stream", "",
  ],
};

export function safeBaseName(name: string): string {
  return (name || "file")
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .toLowerCase() || "file";
}
