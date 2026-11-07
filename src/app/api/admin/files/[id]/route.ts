import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { handle, fail } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { readObject, storageDriver, privateDownloadUrl } from "@/server/storage";

type Ctx = { params: Promise<{ id: string }> };

const INLINE_SAFE = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"]);

/** Customer artwork download — admin only. SVG and other formats are always forced to download. */
export const GET = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi();
  const file = await prisma.inquiryFile.findUnique({ where: { id: (await params).id } });
  if (!file) return fail(404, "File not found");
  const inline = new URL(req.url).searchParams.get("inline") === "1" && INLINE_SAFE.has(file.mimeType);
  if (storageDriver() === "s3" && !inline) {
    return NextResponse.redirect(await privateDownloadUrl(file.storageKey, file.originalName));
  }
  const buf = await readObject(file.storageKey);
  if (!buf) return fail(404, "File is missing from storage");
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${file.originalName.replace(/["\r\n]/g, "")}"`,
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
});
