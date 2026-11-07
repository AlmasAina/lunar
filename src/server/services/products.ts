import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { productInputSchema, categoryInputSchema, type ProductInput } from "@/lib/validation";
import { sanitizeRichText } from "@/lib/sanitize";
import { slugify, uniqueSlug } from "@/lib/slug";
import type { CustomizationOption, SpecRow } from "@/lib/types";
import { recordSlugChange } from "./redirects";
import { HttpError } from "../auth/guard";

export const productCardSelect = {
  id: true, name: true, slug: true, shortDescription: true, availableQuantity: true, quantityNote: true,
  moq: true, unit: true, featured: true, customizationEnabled: true,
  category: { select: { id: true, name: true, slug: true } },
  media: { where: { type: "IMAGE" }, orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export async function listPublishedProducts(opts: { q?: string; category?: string; customizable?: boolean; sort?: string; page?: number; perPage?: number } = {}) {
  const perPage = Math.min(Math.max(opts.perPage ?? 12, 1), 48);
  const page = Math.max(opts.page ?? 1, 1);
  const where: Prisma.ProductWhereInput = { published: true };
  if (opts.category) where.category = { slug: opts.category };
  if (opts.customizable) where.customizationEnabled = true;
  if (opts.q) {
    const q = opts.q.trim().slice(0, 100);
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { shortDescription: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    opts.sort === "name" ? [{ name: "asc" }] : opts.sort === "newest" ? [{ createdAt: "desc" }] : [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }];
  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, select: productCardSelect, skip: (page - 1) * perPage, take: perPage }),
    prisma.product.count({ where }),
  ]);
  return { items, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function listFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { published: true, featured: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: productCardSelect,
    take: limit,
  });
}

export async function getProductBySlug(slug: string, includeUnpublished = false) {
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      media: { orderBy: [{ type: "asc" }, { sortOrder: "asc" }] },
      related: { where: { published: true }, select: productCardSelect, take: 8 },
    },
  });
  if (!p || (!p.published && !includeUnpublished)) return null;
  return {
    ...p,
    specifications: (p.specifications as SpecRow[]) || [],
    customizationOptions: (p.customizationOptions as CustomizationOption[]) || [],
  };
}

/** Related products: explicit selections first, then same-category fill-ins. */
export async function getRelatedProducts(product: { id: string; categoryId: string | null; related: ProductCardData[] }, limit = 4) {
  const chosen = product.related.slice(0, limit);
  if (chosen.length >= limit || !product.categoryId) return chosen;
  const more = await prisma.product.findMany({
    where: { published: true, categoryId: product.categoryId, id: { notIn: [product.id, ...chosen.map((c) => c.id)] } },
    select: productCardSelect,
    take: limit - chosen.length,
    orderBy: { featured: "desc" },
  });
  return [...chosen, ...more];
}

export async function listCategoriesWithCounts() {
  const cats = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { published: true } } } } },
  });
  return cats.map((c) => ({ ...c, productCount: c._count.products }));
}

function normalizeProductData(input: ProductInput) {
  return {
    name: input.name,
    sku: input.sku,
    shortDescription: input.shortDescription,
    description: sanitizeRichText(input.description),
    specifications: input.specifications,
    availableQuantity: input.availableQuantity,
    quantityNote: input.quantityNote,
    moq: input.moq,
    unit: input.unit,
    bulkInfo: input.bulkInfo,
    leadTimeNote: input.leadTimeNote,
    customizationEnabled: input.customizationEnabled,
    customizationOptions: dedupeOptionIds(input.customizationOptions),
    published: input.published,
    featured: input.featured,
    sortOrder: input.sortOrder,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
}

function dedupeOptionIds(opts: CustomizationOption[]): CustomizationOption[] {
  const seen = new Set<string>();
  return opts.map((o) => {
    let id = slugify(o.id || o.label).replace(/-/g, "_") || "option";
    while (seen.has(id)) id = `${id}_2`;
    seen.add(id);
    return { ...o, id, options: ["select", "multiselect"].includes(o.type) ? o.options : [] };
  });
}

async function validateRefs(input: ProductInput, selfId?: string) {
  if (input.categoryId) {
    const c = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!c) throw new HttpError(422, "Selected category does not exist", { categoryId: "Category not found" });
  }
  const relatedIds = [...new Set(input.relatedIds)].filter((id) => id !== selfId);
  if (relatedIds.length) {
    const count = await prisma.product.count({ where: { id: { in: relatedIds } } });
    if (count !== relatedIds.length) throw new HttpError(422, "One or more related products do not exist");
  }
  if (input.moq !== null && input.availableQuantity !== null && input.moq > input.availableQuantity && input.availableQuantity > 0) {
    throw new HttpError(422, "MOQ cannot exceed the available quantity", { moq: "MOQ is greater than available quantity" });
  }
  return relatedIds;
}

function mediaCreates(media: ProductInput["media"]) {
  return media.map((m, i) => ({ type: m.type, url: m.url, posterUrl: m.posterUrl, alt: m.alt, title: m.title, sortOrder: i }));
}

export async function createProduct(raw: unknown) {
  const input = productInputSchema.parse(raw);
  const relatedIds = await validateRefs(input);
  const slug = input.slug
    ? await assertSlugFree(input.slug)
    : await uniqueSlug(input.name, async (s) => !!(await prisma.product.findUnique({ where: { slug: s } })));
  return prisma.product.create({
    data: {
      ...normalizeProductData(input),
      slug,
      category: input.categoryId ? { connect: { id: input.categoryId } } : undefined,
      related: { connect: relatedIds.map((id) => ({ id })) },
      media: { create: mediaCreates(input.media) },
    },
  });
}

async function assertSlugFree(slug: string, selfId?: string) {
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing && existing.id !== selfId) throw new HttpError(409, "This URL slug is already used by another product", { slug: "Slug already in use" });
  return slug;
}

export async function updateProduct(id: string, raw: unknown) {
  const input = productInputSchema.parse(raw);
  const current = await prisma.product.findUnique({ where: { id } });
  if (!current) throw new HttpError(404, "Product not found");
  const relatedIds = await validateRefs(input, id);
  const slug = input.slug ? await assertSlugFree(input.slug, id) : current.slug;
  const updated = await prisma.$transaction(async (tx) => {
    await tx.productMedia.deleteMany({ where: { productId: id } });
    return tx.product.update({
      where: { id },
      data: {
        ...normalizeProductData(input),
        slug,
        category: input.categoryId ? { connect: { id: input.categoryId } } : { disconnect: true },
        related: { set: relatedIds.map((rid) => ({ id: rid })) },
        media: { create: mediaCreates(input.media) },
      },
    });
  });
  if (slug !== current.slug) await recordSlugChange("/products", current.slug, slug);
  return updated;
}

export async function setProductFlags(id: string, flags: { published?: boolean; featured?: boolean }) {
  return prisma.product.update({ where: { id }, data: flags });
}

export async function deleteProduct(id: string) {
  const p = await prisma.product.delete({ where: { id } });
  // old URL should no longer redirect anywhere stale
  await prisma.redirect.deleteMany({ where: { toPath: `/products/${p.slug}` } });
  return p;
}

export async function getProductForAdmin(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { media: { orderBy: { sortOrder: "asc" } }, related: { select: { id: true, name: true } }, category: true },
  });
}

// ---------- categories ----------
export async function createCategory(raw: unknown) {
  const input = categoryInputSchema.parse(raw);
  const slug = input.slug || (await uniqueSlug(input.name, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } }))));
  return prisma.category.create({ data: { ...input, slug } });
}

export async function updateCategory(id: string, raw: unknown) {
  const input = categoryInputSchema.parse(raw);
  const current = await prisma.category.findUnique({ where: { id } });
  if (!current) throw new HttpError(404, "Category not found");
  return prisma.category.update({ where: { id }, data: { ...input, slug: input.slug || current.slug } });
}
