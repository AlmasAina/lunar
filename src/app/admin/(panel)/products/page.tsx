import Link from "next/link";
import { Plus, Search, Pencil, ExternalLink, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { ToggleFlag, DeleteButton } from "@/components/admin/RowActions";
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
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500">
            <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Quantity / MOQ</th><th className="px-4 py-3">Published</th><th className="px-4 py-3">Featured</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {products.length === 0 && <tr><td colSpan={7} className="px-4 py-16 text-center text-ink-500">No products found. <Link href="/admin/products/new" className="font-semibold text-brand-600">Add your first product</Link>.</td></tr>}
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-ink-50/60" data-testid="product-row">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.media[0] ? <img src={p.media[0].url} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <span className="h-11 w-11 rounded-lg bg-ink-100" />}
                    <div className="min-w-0"><Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-brand-600">{p.name}</Link><p className="truncate text-xs text-ink-400">/products/{p.slug} · {p._count.media} media{p.customizationEnabled && <> · <Sparkles className="inline h-3 w-3 text-brand-500" /> custom</>}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-600">{p.category?.name || <span className="text-ink-400">—</span>}</td>
                <td className="px-4 py-3 text-ink-600">{p.availableQuantity !== null ? formatNumber(p.availableQuantity) : p.quantityNote || "—"}{p.moq ? <span className="block text-xs text-ink-400">MOQ {formatNumber(p.moq)}</span> : null}</td>
                <td className="px-4 py-3"><ToggleFlag url={`/api/admin/products/${p.id}`} field="published" value={p.published} labels={["Published — click to unpublish", "Draft — click to publish"]} /></td>
                <td className="px-4 py-3"><ToggleFlag url={`/api/admin/products/${p.id}`} field="featured" value={p.featured} labels={["Featured", "Not featured"]} /></td>
                <td className="px-4 py-3 text-xs text-ink-500">{formatDate(p.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/products/${p.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><Pencil className="h-3.5 w-3.5" />Edit</Link>
                    <Link href={p.published ? `/products/${p.slug}` : `/api/admin/preview?type=product&slug=${p.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><ExternalLink className="h-3.5 w-3.5" />{p.published ? "View" : "Preview"}</Link>
                    <DeleteButton url={`/api/admin/products/${p.id}`} confirmText={`Delete “${p.name}”? This cannot be undone.`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
