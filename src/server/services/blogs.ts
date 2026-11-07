import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { blogInputSchema } from "@/lib/validation";
import { sanitizeRichText, stripHtml, truncate } from "@/lib/sanitize";
import { slugify, uniqueSlug } from "@/lib/slug";
import { recordSlugChange } from "./redirects";
import { HttpError } from "../auth/guard";

/** A post is live when it is PUBLISHED and its publish date has arrived (future dates = scheduled). */
export function liveWhere(now = new Date()): Prisma.BlogPostWhereInput {
  return { status: "PUBLISHED", publishedAt: { lte: now } };
}

export const postCardSelect = {
  id: true, title: true, slug: true, excerpt: true, featuredImage: true, featuredImageAlt: true,
  publishedAt: true, authorName: true, categories: { select: { name: true, slug: true } },
} satisfies Prisma.BlogPostSelect;

export async function listLivePosts(opts: { q?: string; category?: string; page?: number; perPage?: number } = {}) {
  const perPage = Math.min(opts.perPage ?? 9, 30);
  const page = Math.max(opts.page ?? 1, 1);
  const where: Prisma.BlogPostWhereInput = { ...liveWhere() };
  if (opts.category) where.categories = { some: { slug: opts.category } };
  if (opts.q) {
    const q = opts.q.trim().slice(0, 100);
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { excerpt: { contains: q, mode: "insensitive" } },
      { content: { contains: q, mode: "insensitive" } },
    ];
  }
  const [items, total] = await Promise.all([
    prisma.blogPost.findMany({ where, orderBy: { publishedAt: "desc" }, select: postCardSelect, skip: (page - 1) * perPage, take: perPage }),
    prisma.blogPost.count({ where }),
  ]);
  return { items, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getPostBySlug(slug: string, includeUnpublished = false) {
  const post = await prisma.blogPost.findUnique({ where: { slug }, include: { categories: true } });
  if (!post) return null;
  const live = post.status === "PUBLISHED" && post.publishedAt && post.publishedAt <= new Date();
  if (!live && !includeUnpublished) return null;
  return post;
}

export async function getRelatedPosts(post: { id: string; categories: { id: string }[] }, limit = 3) {
  const catIds = post.categories.map((c) => c.id);
  const related = await prisma.blogPost.findMany({
    where: { ...liveWhere(), id: { not: post.id }, ...(catIds.length ? { categories: { some: { id: { in: catIds } } } } : {}) },
    orderBy: { publishedAt: "desc" },
    select: postCardSelect,
    take: limit,
  });
  if (related.length >= limit) return related;
  const more = await prisma.blogPost.findMany({
    where: { ...liveWhere(), id: { notIn: [post.id, ...related.map((r) => r.id)] } },
    orderBy: { publishedAt: "desc" },
    select: postCardSelect,
    take: limit - related.length,
  });
  return [...related, ...more];
}

function postData(input: ReturnType<typeof blogInputSchema.parse>) {
  const content = sanitizeRichText(input.content);
  return {
    title: input.title,
    excerpt: input.excerpt || truncate(stripHtml(content), 220),
    content,
    featuredImage: input.featuredImage,
    featuredImageAlt: input.featuredImageAlt,
    authorName: input.authorName,
    status: input.status,
    // publishing without a date means "now"; a future date schedules the post
    publishedAt: input.status === "PUBLISHED" ? input.publishedAt ?? new Date() : input.publishedAt,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
}

export async function createPost(raw: unknown) {
  const input = blogInputSchema.parse(raw);
  const slug = input.slug ? await assertPostSlugFree(input.slug) : await uniqueSlug(input.title, async (s) => !!(await prisma.blogPost.findUnique({ where: { slug: s } })));
  return prisma.blogPost.create({
    data: { ...postData(input), slug, categories: { connect: input.categoryIds.map((id) => ({ id })) } },
  });
}

async function assertPostSlugFree(slug: string, selfId?: string) {
  const e = await prisma.blogPost.findUnique({ where: { slug } });
  if (e && e.id !== selfId) throw new HttpError(409, "This URL slug is already used by another post", { slug: "Slug already in use" });
  return slug;
}

export async function updatePost(id: string, raw: unknown) {
  const input = blogInputSchema.parse(raw);
  const current = await prisma.blogPost.findUnique({ where: { id } });
  if (!current) throw new HttpError(404, "Post not found");
  const slug = input.slug ? await assertPostSlugFree(input.slug, id) : current.slug;
  const updated = await prisma.blogPost.update({
    where: { id },
    data: { ...postData(input), slug, categories: { set: input.categoryIds.map((cid) => ({ id: cid })) } },
  });
  if (slug !== current.slug) await recordSlugChange("/blogs", current.slug, slug);
  return updated;
}

export async function createBlogCategory(name: string, slug?: string, description?: string) {
  const n = name.trim();
  if (n.length < 2 || n.length > 80) throw new HttpError(422, "Category name must be 2–80 characters", { name: "Invalid name" });
  const s = slug ? slugify(slug) : await uniqueSlug(n, async (c) => !!(await prisma.blogCategory.findUnique({ where: { slug: c } })));
  return prisma.blogCategory.create({ data: { name: n, slug: s, description: description?.slice(0, 500) || null } });
}
