import { z } from "zod";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { updateProduct, deleteProduct, setProductFlags, getProductForAdmin } from "@/server/services/products";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";
import { HttpError } from "@/server/auth/guard";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi();
  const p = await getProductForAdmin((await params).id);
  if (!p) throw new HttpError(404, "Product not found");
  return ok(p);
});

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi();
  const p = await updateProduct((await params).id, await readJson(req));
  await logActivity(admin.id, "update", "product", `Updated product “${p.name}”`, p.id);
  revalidateContent("catalog");
  return ok(p);
});

const flags = z.object({ published: z.boolean().optional(), featured: z.boolean().optional() });
export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi();
  const p = await setProductFlags((await params).id, flags.parse(await readJson(req)));
  await logActivity(admin.id, "update", "product", `${p.published ? "Published" : "Unpublished"} “${p.name}”${p.featured ? " (featured)" : ""}`, p.id);
  revalidateContent("catalog");
  return ok(p);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("ADMIN");
  const p = await deleteProduct((await params).id);
  await logActivity(admin.id, "delete", "product", `Deleted product “${p.name}”`, p.id);
  revalidateContent("catalog");
  return ok({ ok: true });
});
