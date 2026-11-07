import { listPublishedProducts } from "@/server/services/products";
import { cachedCategories } from "@/server/cached";
import { buildMetadata } from "@/server/seo/metadata";
import { ProductBrowser } from "@/components/site/ProductBrowser";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbLd } from "@/server/seo/jsonld";

export const dynamic = "force-dynamic";
type SP = Promise<{ q?: string; category?: string; sort?: string; page?: string; customizable?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return buildMetadata({
    title: "Industrial Products Catalog",
    description: "Browse Janlunar Industries' catalog of industrial workwear, safety equipment and engineered components. Custom branding, MOQ details and bulk quotations.",
    path: "/products",
    noindex: !!(sp.q || sp.page || sp.sort || sp.customizable),
  });
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [data, categories] = await Promise.all([
    listPublishedProducts({ q: sp.q, category: sp.category, sort: sp.sort, page, customizable: sp.customizable === "1" }),
    cachedCategories(),
  ]);
  return (
    <>
      <PageHero eyebrow="Product Catalog" title="Industrial products, built for business" subtitle="Explore our range, check quantities and minimum order quantities, and request a tailored quotation — no prices, just partnership.">
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "Products" }]} />
      </PageHero>
      <section className="section">
        <div className="container">
          <ProductBrowser basePath="/products" {...data} q={sp.q} sort={sp.sort} customizable={sp.customizable === "1"} categories={categories} activeCategory={sp.category} />
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }])} />
    </>
  );
}
