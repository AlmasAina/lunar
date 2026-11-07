import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { listPublishedProducts } from "@/server/services/products";
import { cachedCategories } from "@/server/cached";
import { buildMetadata } from "@/server/seo/metadata";
import { ProductBrowser } from "@/components/site/ProductBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbLd } from "@/server/seo/jsonld";

export const dynamic = "force-dynamic";
type P = Promise<{ slug: string }>;
type SP = Promise<{ q?: string; sort?: string; page?: string; customizable?: string }>;

export async function generateMetadata({ params, searchParams }: { params: P; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) return {};
  return buildMetadata({
    title: c.seoTitle || `${c.name} — Manufacturer & Bulk Supplier`,
    description: c.seoDescription || c.description || `Explore ${c.name} manufactured by Janlunar Industries. Custom options and bulk quotations available.`,
    path: `/products/category/${c.slug}`,
    image: c.image,
    noindex: !!(sp.q || sp.page || sp.sort || sp.customizable),
  });
}

export default async function CategoryPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const [data, categories] = await Promise.all([
    listPublishedProducts({ q: sp.q, category: slug, sort: sp.sort, page: Math.max(1, Number(sp.page) || 1), customizable: sp.customizable === "1" }),
    cachedCategories(),
  ]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/products" }, { name: category.name, path: `/products/category/${slug}` }];
  return (
    <>
      <PageHero eyebrow="Category" title={category.name} subtitle={category.description || undefined} image={category.image}>
        <Breadcrumbs dark items={crumbs} />
      </PageHero>
      <section className="section">
        <div className="container">
          <ProductBrowser basePath={`/products/category/${slug}`} {...data} q={sp.q} sort={sp.sort} customizable={sp.customizable === "1"} categories={categories} activeCategory={slug} lockCategory />
        </div>
      </section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
