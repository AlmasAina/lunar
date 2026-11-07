import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().max(500).optional().nullable() });

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi();
  const b = schema.parse(await readJson(req));
  return ok(await prisma.blogCategory.update({ where: { id: (await params).id }, data: b }));
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi("ADMIN");
  await prisma.blogCategory.delete({ where: { id: (await params).id } });
  return ok({ ok: true });
});
