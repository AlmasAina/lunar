import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { createPost } from "@/server/services/blogs";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

export const POST = handle(async (req: Request) => {
  const admin = await requireAdminApi();
  const p = await createPost(await readJson(req));
  await logActivity(admin.id, "create", "blog", `Created post “${p.title}”`, p.id);
  revalidateContent("blog");
  return ok(p, 201);
});
