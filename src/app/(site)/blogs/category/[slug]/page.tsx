import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { listLivePosts } from "@/server/services/blogs";
import { buildMetadata } from "@/server/seo/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BlogList } from "@/components/site/BlogList";

export const dynamic = "force-dynamic";
type P = Promise<{ slug: string }>;
type SP = Promise<{ q?: string; page?: string }>;

export async function generateMetadata({ params }: { params: P }) {
  const c = await prisma.blogCategory.findUnique({ where: { slug: (await params).slug } });
  if (!c) return {};
  return buildMetadata({ title: `${c.name} Articles`, description: c.description || `Articles about ${c.name} from Janlunar Industries.`, path: `/blogs/category/${c.slug}` });
}

export default async function BlogCategoryPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await prisma.blogCategory.findUnique({ where: { slug } });
  if (!cat) notFound();
  const [data, categories] = await Promise.all([listLivePosts({ q: sp.q, category: slug, page: Math.max(1, Number(sp.page) || 1) }), prisma.blogCategory.findMany({ orderBy: { name: "asc" } })]);
  return (
    <>
      <PageHero eyebrow="Blog category" title={cat.name} subtitle={cat.description || undefined}>
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "Blogs", path: "/blogs" }, { name: cat.name }]} />
      </PageHero>
      <section className="section"><div className="container"><BlogList basePath={`/blogs/category/${slug}`} posts={data.items} page={data.page} pages={data.pages} q={sp.q} categories={categories} active={slug} /></div></section>
    </>
  );
}
