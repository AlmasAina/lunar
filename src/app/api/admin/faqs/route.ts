import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { faqInputSchema } from "@/lib/validation";

export const POST = handle(async (req: Request) => {
  await requireAdminApi();
  return ok(await prisma.faq.create({ data: faqInputSchema.parse(await readJson(req)) }), 201);
});
