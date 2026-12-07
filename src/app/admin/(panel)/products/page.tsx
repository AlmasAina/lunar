import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProductTable } from "@/components/admin/ProductTable";
import { formatNumber, formatDate } from "@/lib/utils";

type SP = Promise<{ q?: string; status?: string; category?: string }>;

export default async function AdminProducts({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = {};
  if (sp.q) where.OR = [{ name: { contains: sp.q, mode: "insensitive" } }, { slug: { contains: sp.q, mode: "insensitive" } }, { sku: { contains: sp.q, mode: "insensitive" } }];
  if (sp.status === "published") where.published = true;
  if (sp.status === "draft") where.published = false;
  if (sp.status === "featured") where.featured = true;
  if (sp.category) where.categoryId = sp.category;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where, orderBy: [{ updatedAt: "desc" }], include: { category: true, media: { where: { type: "IMAGE" }, orderBy: { sortOrder: "asc" }, take: 1 }, _count: { select: { media: true, inquiries: true } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <PageHeader title="Products" description={`${products.length} product${products.length === 1 ? "" : "s"}`} actions={<Link href="/admin/products/new" className="btn-primary" data-testid="new-product"><Plus className="h-4 w-4" />Add product</Link>} />
      <form className="card mb-6 flex flex-wrap gap-3 p-4">
        <div className="relative min-w-[200px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input name="q" defaultValue={sp.q} placeholder="Search name, slug or SKU" className="input pl-9" /></div>
        <select name="status" defaultValue={sp.status || ""} className="input w-auto"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="featured">Featured</option></select>
        <select name="category" defaultValue={sp.category || ""} className="input w-auto"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn-dark">Filter</button>
      </form>
      <ProductTable rows={products.map((p) => ({
        id: p.id, name: p.name, slug: p.slug, image: p.media[0]?.url || null, category: p.category?.name || null,
        qty: p.availableQuantity !== null ? formatNumber(p.availableQuantity) : p.quantityNote || "—", moq: p.moq ? formatNumber(p.moq) : "",
        published: p.published, featured: p.featured, custom: p.customizationEnabled, media: p._count.media, updated: formatDate(p.updatedAt),
      }))} />
    </>
  );
}
