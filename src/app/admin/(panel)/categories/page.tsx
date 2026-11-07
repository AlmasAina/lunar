import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { CategoryManager } from "@/components/admin/CategoryManager";

export default async function Categories() {
  const cats = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Product categories" description="Organise products. Each category has its own SEO landing page." />
      <CategoryManager categories={cats.map((c) => ({ ...c, count: c._count.products }))} />
    </>
  );
}
