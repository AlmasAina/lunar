import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { BlogForm } from "@/components/admin/BlogForm";
import { siteUrl } from "@/lib/site";

export default async function NewPost() {
  const categories = await prisma.blogCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="New blog post" />
      <BlogForm categories={categories} siteUrl={siteUrl()} initial={{ title: "", slug: "", excerpt: "", content: "", featuredImage: "", featuredImageAlt: "", authorName: "Janlunar Industries", status: "DRAFT", publishedAt: "", seoTitle: "", seoDescription: "", categoryIds: [] }} />
    </>
  );
}
