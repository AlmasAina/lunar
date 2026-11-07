import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { liveWhere } from "@/server/services/blogs";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, posts, blogCats] = await Promise.all([
    prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true, media: { where: { type: "IMAGE" }, take: 3, select: { url: true } } } }),
    prisma.category.findMany({ where: { products: { some: { published: true } } }, select: { slug: true, updatedAt: true } }),
    prisma.blogPost.findMany({ where: liveWhere(), select: { slug: true, updatedAt: true, featuredImage: true } }),
    prisma.blogCategory.findMany({ where: { posts: { some: liveWhere() } }, select: { slug: true } }),
  ]);
  const abs = (u: string) => (u.startsWith("http") ? u : siteUrl(u));
  const now = new Date();
  return [
    { url: siteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: siteUrl("/products"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: siteUrl("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: siteUrl("/blogs"), changeFrequency: "weekly", priority: 0.7 },
    { url: siteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
    { url: siteUrl("/request-quote"), changeFrequency: "yearly", priority: 0.7 },
    ...categories.map((c) => ({ url: siteUrl(`/products/category/${c.slug}`), lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: siteUrl(`/products/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8, images: p.media.map((m) => abs(m.url)) })),
    ...blogCats.map((c) => ({ url: siteUrl(`/blogs/category/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...posts.map((p) => ({ url: siteUrl(`/blogs/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, images: p.featuredImage ? [abs(p.featuredImage)] : undefined })),
  ];
}
