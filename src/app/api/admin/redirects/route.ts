import { prisma } from "@/lib/db";
import { handle, readJson, ok, fail } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { redirectInputSchema } from "@/lib/validation";

export const POST = handle(async (req: Request) => {
  await requireAdminApi("ADMIN");
  const data = redirectInputSchema.parse(await readJson(req));
  if (data.fromPath === data.toPath) return fail(422, "A redirect cannot point to itself");
  return ok(await prisma.redirect.create({ data }), 201);
});
