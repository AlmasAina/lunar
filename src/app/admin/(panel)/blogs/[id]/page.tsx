import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { BlogForm } from "@/components/admin/BlogForm";
import { siteUrl } from "@/lib/site";

function toLocalInput(d: Date | null) {
  if (!d) return "";
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const p = await prisma.blogPost.findUnique({ where: { id: (await params).id }, include: { categories: { select: { id: true } } } });
  if (!p) notFound();
  const categories = await prisma.blogCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title={`Edit: ${p.title}`} description={siteUrl(`/blogs/${p.slug}`)} />
      <BlogForm key={p.updatedAt.toISOString()} categories={categories} siteUrl={siteUrl()} initial={{
        id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, featuredImage: p.featuredImage || "", featuredImageAlt: p.featuredImageAlt || "",
        authorName: p.authorName, status: p.status, publishedAt: toLocalInput(p.publishedAt), seoTitle: p.seoTitle || "", seoDescription: p.seoDescription || "", categoryIds: p.categories.map((c) => c.id),
      }} />
    </>
  );
}
