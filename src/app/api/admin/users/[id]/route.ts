import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok, fail } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.object({ role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]).optional(), active: z.boolean().optional() });

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("SUPER_ADMIN");
  const { id } = await params;
  if (id === admin.id) return fail(400, "You cannot change your own role or status");
  return ok(await prisma.adminUser.update({ where: { id }, data: schema.parse(await readJson(req)), select: { id: true, role: true, active: true } }));
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("SUPER_ADMIN");
  const { id } = await params;
  if (id === admin.id) return fail(400, "You cannot delete your own account");
  await prisma.adminUser.delete({ where: { id } });
  return ok({ ok: true });
});
