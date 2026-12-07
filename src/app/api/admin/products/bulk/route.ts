import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

const schema = z.object({ ids: z.array(z.string().max(64)).min(1).max(200), action: z.enum(["publish", "unpublish", "feature", "unfeature", "delete"]) });

export const POST = handle(async (req: Request) => {
  const { ids, action } = schema.parse(await readJson(req));
  const admin = await requireAdminApi(action === "delete" ? "ADMIN" : "EDITOR");
  const where = { id: { in: ids } };
  let count = 0;
  if (action === "delete") {
    const slugs = await prisma.product.findMany({ where, select: { slug: true } });
    count = (await prisma.product.deleteMany({ where })).count;
    await prisma.redirect.deleteMany({ where: { toPath: { in: slugs.map((s) => `/products/${s.slug}`) } } });
  } else {
    const data = { publish: { published: true }, unpublish: { published: false }, feature: { featured: true }, unfeature: { featured: false } }[action];
    count = (await prisma.product.updateMany({ where, data })).count;
  }
  await logActivity(admin.id, action, "product", `Bulk ${action}: ${count} product${count === 1 ? "" : "s"}`);
  revalidateContent("catalog");
  return ok({ count });
});
