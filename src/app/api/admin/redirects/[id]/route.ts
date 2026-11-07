import { prisma } from "@/lib/db";
import { handle, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi("ADMIN");
  await prisma.redirect.delete({ where: { id: (await params).id } });
  return ok({ ok: true });
});
