import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { siteUrl } from "@/lib/site";

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="Add product" description="Create a new product page with its own SEO-friendly URL." />
      <ProductForm categories={categories} siteUrl={siteUrl()} initial={{
        name: "", slug: "", sku: "", shortDescription: "", description: "", specifications: [{ label: "", value: "" }], availableQuantity: "", quantityNote: "", moq: "", unit: "pcs",
        bulkInfo: "", leadTimeNote: "", customizationEnabled: true, customizationOptions: [], published: false, featured: false, sortOrder: 0, seoTitle: "", seoDescription: "",
        categoryId: "", related: [], media: [],
      }} />
    </>
  );
}
