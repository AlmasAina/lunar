import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { createProduct } from "@/server/services/products";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

export const GET = handle(async (req: Request) => {
  await requireAdminApi();
  const q = new URL(req.url).searchParams.get("q") || "";
  const items = await prisma.product.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : {},
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
    take: 50,
  });
  return ok(items);
});

export const POST = handle(async (req: Request) => {
  const admin = await requireAdminApi();
  const p = await createProduct(await readJson(req));
  await logActivity(admin.id, "create", "product", `Created product “${p.name}”`, p.id);
  revalidateContent("catalog");
  return ok(p, 201);
});
