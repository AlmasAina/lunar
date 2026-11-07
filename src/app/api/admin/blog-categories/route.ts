import { z } from "zod";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { createBlogCategory } from "@/server/services/blogs";

const schema = z.object({ name: z.string(), slug: z.string().optional(), description: z.string().optional() });

export const POST = handle(async (req: Request) => {
  await requireAdminApi();
  const b = schema.parse(await readJson(req));
  return ok(await createBlogCategory(b.name, b.slug, b.description), 201);
});
