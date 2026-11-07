import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { updateCategory } from "@/server/services/products";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi();
  const c = await updateCategory((await params).id, await readJson(req));
  await logActivity(admin.id, "update", "category", `Updated category “${c.name}”`, c.id);
  revalidateContent("catalog");
  return ok(c);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("ADMIN");
  const c = await prisma.category.delete({ where: { id: (await params).id } });
  await logActivity(admin.id, "delete", "category", `Deleted category “${c.name}” (products kept, uncategorised)`, c.id);
  revalidateContent("catalog");
  return ok({ ok: true });
});
