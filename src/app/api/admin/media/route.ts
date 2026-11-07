import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { registerMedia } from "@/server/storage/uploads";

export const GET = handle(async (req: Request) => {
  await requireAdminApi();
  const sp = new URL(req.url).searchParams;
  const type = sp.get("type");
  const q = sp.get("q") || "";
  const items = await prisma.media.findMany({
    where: {
      ...(type === "image" ? { mimeType: { startsWith: "image/" } } : type === "video" ? { mimeType: { startsWith: "video/" } } : {}),
      ...(q ? { OR: [{ filename: { contains: q, mode: "insensitive" } }, { alt: { contains: q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return ok(items);
});

const reg = z.object({ ticket: z.string().min(10).max(4000), alt: z.string().max(200).default("") });
export const POST = handle(async (req: Request) => {
  await requireAdminApi();
  const b = reg.parse(await readJson(req));
  return ok(await registerMedia(b.ticket, b.alt), 201);
});
