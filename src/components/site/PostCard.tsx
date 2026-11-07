import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatDate } from "@/lib/utils";

type Post = { title: string; slug: string; excerpt: string; featuredImage: string | null; featuredImageAlt: string | null; publishedAt: Date | null; categories: { name: string; slug: string }[] };

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white transition hover:-translate-y-1 hover:shadow-card">
      <Link href={`/blogs/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-ink-900" tabIndex={-1} aria-hidden="true">
        <SmartImage src={post.featuredImage} alt={post.featuredImageAlt || post.title} sizes="(max-width: 768px) 100vw, 33vw" className="transition duration-700 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          {post.categories[0] && <Link href={`/blogs/category/${post.categories[0].slug}`} className="chip">{post.categories[0].name}</Link>}
          <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
        </div>
        <h3 className="mt-3 text-xl font-bold leading-snug"><Link href={`/blogs/${post.slug}`} className="hover:text-brand-600">{post.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-ink-500">{post.excerpt}</p>
        <Link href={`/blogs/${post.slug}`} className="mt-auto pt-4 text-sm font-semibold text-brand-600 hover:text-brand-700">Read article →</Link>
      </div>
    </article>
  );
}
