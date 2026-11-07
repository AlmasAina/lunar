import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { draftMode } from "next/headers";
import { ArrowRight, Clock } from "lucide-react";
import { getPostBySlug, getRelatedPosts } from "@/server/services/blogs";
import { listFeaturedProducts } from "@/server/services/products";
import { findRedirect } from "@/server/services/redirects";
import { getAdmin } from "@/server/auth/guard";
import { buildMetadata } from "@/server/seo/metadata";
import { articleLd, breadcrumbLd } from "@/server/seo/jsonld";
import { stripHtml, truncate } from "@/lib/sanitize";
import { formatDate, readingTime } from "@/lib/utils";
import { siteUrl } from "@/lib/site";
import { SmartImage } from "@/components/ui/SmartImage";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { PostCard } from "@/components/site/PostCard";
import { ShareLink } from "@/components/site/ProductInquiry";

export const dynamic = "force-dynamic";
type P = Promise<{ slug: string }>;

async function load(slug: string) {
  const preview = (await draftMode()).isEnabled && !!(await getAdmin());
  return getPostBySlug(slug, preview);
}

export async function generateMetadata({ params }: { params: P }) {
  const post = await load((await params).slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  return buildMetadata({
    title: post.seoTitle || post.title, absoluteTitle: !!post.seoTitle,
    description: post.seoDescription || truncate(post.excerpt || stripHtml(post.content), 160),
    path: `/blogs/${post.slug}`, image: post.featuredImage, type: "article", publishedTime: post.publishedAt?.toISOString(),
    noindex: post.status !== "PUBLISHED",
  });
}

export default async function BlogPostPage({ params }: { params: P }) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) {
    const r = await findRedirect(`/blogs/${slug}`);
    if (r) permanentRedirect(r.toPath);
    notFound();
  }
  const [related, products] = await Promise.all([getRelatedPosts(post), listFeaturedProducts(3)]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blogs", path: "/blogs" }, { name: post.title, path: `/blogs/${post.slug}` }];
  const isLive = post.status === "PUBLISHED" && post.publishedAt && post.publishedAt <= new Date();
  return (
    <>
      {!isLive && <div className="bg-amber-100 py-2 text-center text-sm font-semibold text-amber-900">Preview — this article is {post.status === "PUBLISHED" ? `scheduled for ${formatDate(post.publishedAt)}` : "a draft"}.</div>}
      <article>
        <header className="relative overflow-hidden bg-ink-950 text-white">
          <div className="grid-bg absolute inset-0" />
          <div className="container relative max-w-4xl py-14 md:py-20">
            <Breadcrumbs dark items={crumbs} />
            <div className="mt-6 flex flex-wrap gap-2">{post.categories.map((c) => <Link key={c.id} href={`/blogs/category/${c.slug}`} className="chip">{c.name}</Link>)}</div>
            <h1 className="mt-4 text-3xl font-black text-white md:text-5xl">{post.title}</h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-300">
              <span>{post.authorName}</span><time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{readingTime(stripHtml(post.content))} min read</span>
            </p>
          </div>
        </header>
        {post.featuredImage && (
          <div className="container -mt-px max-w-5xl pt-10">
            <div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-ink-900"><SmartImage src={post.featuredImage} alt={post.featuredImageAlt || post.title} priority sizes="(max-width: 1024px) 100vw, 1024px" /></div>
          </div>
        )}
        <div className="container grid max-w-6xl gap-12 py-12 lg:grid-cols-[1fr_280px]">
          <div>
            <div className="prose-brand" dangerouslySetInnerHTML={{ __html: post.content }} />
            <div className="mt-10 flex items-center gap-3 border-t border-ink-100 pt-6"><span className="text-sm text-ink-500">Share this article:</span><ShareLink url={siteUrl(`/blogs/${post.slug}`)} /></div>
          </div>
          {products.length > 0 && (
            <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
              <p className="text-sm font-bold uppercase tracking-widest text-ink-500">Featured products</p>
              {products.map((p) => (
                <Link key={p.id} href={`/products/${p.slug}`} className="group flex gap-3 rounded-xl border border-ink-100 p-3 hover:border-brand-300">
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-ink-900"><SmartImage src={p.media[0]?.url} alt={p.media[0]?.alt || p.name} sizes="64px" /></span>
                  <span className="min-w-0"><span className="block text-sm font-bold group-hover:text-brand-600">{p.name}</span><span className="line-clamp-2 text-xs text-ink-500">{p.shortDescription}</span></span>
                </Link>
              ))}
              <Link href="/request-quote" className="btn-primary w-full">Request a Quote <ArrowRight className="h-4 w-4" /></Link>
            </aside>
          )}
        </div>
      </article>
      {related.length > 0 && (
        <section className="section bg-ink-50"><div className="container"><h2 className="section-title">Related articles</h2><div className="mt-10 grid gap-6 md:grid-cols-3">{related.map((r) => <PostCard key={r.id} post={r} />)}</div></div></section>
      )}
      <JsonLd data={articleLd({ title: post.title, slug: post.slug, description: post.excerpt, image: post.featuredImage, publishedAt: post.publishedAt, updatedAt: post.updatedAt, author: post.authorName })} />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
