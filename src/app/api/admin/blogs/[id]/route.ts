import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { updatePost } from "@/server/services/blogs";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi();
  const p = await updatePost((await params).id, await readJson(req));
  await logActivity(admin.id, "update", "blog", `Updated post “${p.title}”`, p.id);
  revalidateContent("blog");
  return ok(p);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("ADMIN");
  const p = await prisma.blogPost.delete({ where: { id: (await params).id } });
  await prisma.redirect.deleteMany({ where: { toPath: `/blogs/${p.slug}` } });
  await logActivity(admin.id, "delete", "blog", `Deleted post “${p.title}”`, p.id);
  revalidateContent("blog");
  return ok({ ok: true });
});
