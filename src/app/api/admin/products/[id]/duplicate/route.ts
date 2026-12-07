import { prisma } from "@/lib/db";
import { handle, ok } from "@/server/http";
import { requireAdminApi, HttpError } from "@/server/auth/guard";
import { uniqueSlug } from "@/lib/slug";
import { logActivity } from "@/server/activity";
import type { Prisma } from "@prisma/client";

/** Copy a product (as an unpublished draft) including media, specs and customization options. */
export const POST = handle(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const admin = await requireAdminApi();
  const src = await prisma.product.findUnique({ where: { id: (await params).id }, include: { media: true, related: { select: { id: true } } } });
  if (!src) throw new HttpError(404, "Product not found");
  const name = `${src.name} (copy)`;
  const slug = await uniqueSlug(name, async (s) => !!(await prisma.product.findUnique({ where: { slug: s } })));
  const { id: _id, createdAt: _c, updatedAt: _u, media, related, categoryId, ...rest } = src; // eslint-disable-line @typescript-eslint/no-unused-vars
  const copy = await prisma.product.create({
    data: {
      ...rest, name, slug, published: false, featured: false,
      specifications: rest.specifications as Prisma.InputJsonValue, customizationOptions: rest.customizationOptions as Prisma.InputJsonValue,
      category: categoryId ? { connect: { id: categoryId } } : undefined,
      related: { connect: related },
      media: { create: media.map((m) => ({ type: m.type, url: m.url, posterUrl: m.posterUrl, alt: m.alt, title: m.title, sortOrder: m.sortOrder })) },
    },
  });
  await logActivity(admin.id, "create", "product", `Duplicated “${src.name}”`, copy.id);
  return ok({ id: copy.id }, 201);
});
