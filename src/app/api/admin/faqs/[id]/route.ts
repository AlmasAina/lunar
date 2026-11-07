import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { faqInputSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  await requireAdminApi();
  return ok(await prisma.faq.update({ where: { id: (await params).id }, data: faqInputSchema.parse(await readJson(req)) }));
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi();
  await prisma.faq.delete({ where: { id: (await params).id } });
  return ok({ ok: true });
});
