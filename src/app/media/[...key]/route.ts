import { NextResponse } from "next/server";
import { readObject, storageDriver } from "@/server/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif",
  mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime",
};

/** Serves PUBLIC media in local-storage mode. Private artwork is never reachable here. */
export async function GET(req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  if (storageDriver() !== "local") return new NextResponse("Not found", { status: 404 });
  const parts = (await params).key;
  if (parts.some((p) => p === ".." || p.includes("\\"))) return new NextResponse("Bad request", { status: 400 });
  const key = `public/${parts.join("/")}`;
  const ext = (key.split(".").pop() || "").toLowerCase();
  const type = TYPES[ext];
  if (!type) return new NextResponse("Not found", { status: 404 });
  const buf = await readObject(key);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  const range = req.headers.get("range");
  const headers: Record<string, string> = {
    "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff",
  };
  if (range && type.startsWith("video/")) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    const start = m?.[1] ? Number(m[1]) : 0;
    const end = m?.[2] ? Math.min(Number(m[2]), buf.length - 1) : buf.length - 1;
    if (start >= buf.length || start > end) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${buf.length}` } });
    return new NextResponse(new Uint8Array(buf.subarray(start, end + 1)), {
      status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${buf.length}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new NextResponse(new Uint8Array(buf), { headers: { ...headers, "Content-Length": String(buf.length) } });
}
