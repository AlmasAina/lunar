import { prisma } from "@/lib/db";
import { listLivePosts } from "@/server/services/blogs";
import { buildMetadata } from "@/server/seo/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BlogList } from "@/components/site/BlogList";

export const dynamic = "force-dynamic";
type SP = Promise<{ q?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return buildMetadata({ title: "Blog — Industrial Insights & Guides", description: "Guides on industrial workwear, safety equipment, custom branding and B2B procurement from Janlunar Industries.", path: "/blogs", noindex: !!(sp.q || sp.page) });
}

export default async function BlogsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [data, categories] = await Promise.all([listLivePosts({ q: sp.q, page }), prisma.blogCategory.findMany({ orderBy: { name: "asc" } })]);
  return (
    <>
      <PageHero eyebrow="Blog" title="Insights for industrial buyers" subtitle="Practical guides on workwear, safety, customization and procurement.">
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "Blogs" }]} />
      </PageHero>
      <section className="section"><div className="container"><BlogList basePath="/blogs" posts={data.items} page={data.page} pages={data.pages} q={sp.q} categories={categories} /></div></section>
    </>
  );
}
