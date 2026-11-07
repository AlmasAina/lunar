import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { createCategory } from "@/server/services/products";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

export const POST = handle(async (req: Request) => {
  const admin = await requireAdminApi();
  const c = await createCategory(await readJson(req));
  await logActivity(admin.id, "create", "category", `Created category “${c.name}”`, c.id);
  revalidateContent("catalog");
  return ok(c, 201);
});
