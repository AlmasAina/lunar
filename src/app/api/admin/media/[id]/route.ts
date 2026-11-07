import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { deleteObject } from "@/server/storage";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi();
  const { alt } = z.object({ alt: z.string().max(200) }).parse(await readJson(req));
  return ok(await prisma.media.update({ where: { id: (await params).id }, data: { alt } }));
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi("ADMIN");
  const m = await prisma.media.delete({ where: { id: (await params).id } });
  await deleteObject(m.key);
  return ok({ ok: true });
});
