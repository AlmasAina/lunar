import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getProductForAdmin } from "@/server/services/products";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { siteUrl } from "@/lib/site";
import type { CustomizationOption, SpecRow } from "@/lib/types";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProductForAdmin((await params).id);
  if (!p) notFound();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title={`Edit: ${p.name}`} description={`Permanent link: ${siteUrl(`/products/${p.slug}`)}`} />
      <ProductForm key={p.updatedAt.toISOString()} categories={categories} siteUrl={siteUrl()} initial={{
        id: p.id, name: p.name, slug: p.slug, sku: p.sku || "", shortDescription: p.shortDescription, description: p.description,
        specifications: (p.specifications as SpecRow[]) || [], availableQuantity: p.availableQuantity?.toString() ?? "", quantityNote: p.quantityNote || "",
        moq: p.moq?.toString() ?? "", unit: p.unit, bulkInfo: p.bulkInfo || "", leadTimeNote: p.leadTimeNote || "", customizationEnabled: p.customizationEnabled,
        customizationOptions: (p.customizationOptions as CustomizationOption[]) || [], published: p.published, featured: p.featured, sortOrder: p.sortOrder,
        seoTitle: p.seoTitle || "", seoDescription: p.seoDescription || "", categoryId: p.categoryId || "", related: p.related,
        media: p.media.map((m) => ({ key: m.id, type: m.type, url: m.url, alt: m.alt, title: m.title, posterUrl: m.posterUrl })),
      }} />
    </>
  );
}
