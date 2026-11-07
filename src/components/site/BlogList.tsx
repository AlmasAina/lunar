import Link from "next/link";
import { Search } from "lucide-react";
import { PostCard } from "./PostCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

type Post = Parameters<typeof PostCard>[0]["post"] & { id: string };

export function BlogList({ basePath, posts, page, pages, q, categories, active }: { basePath: string; posts: Post[]; page: number; pages: number; q?: string; categories: { name: string; slug: string }[]; active?: string }) {
  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <nav className="flex flex-wrap gap-2" aria-label="Blog categories">
          <Link href="/blogs" className={cn("rounded-full px-4 py-2 text-sm font-semibold", !active ? "bg-ink-950 text-white" : "bg-ink-50 hover:bg-ink-100")}>All</Link>
          {categories.map((c) => <Link key={c.slug} href={`/blogs/category/${c.slug}`} className={cn("rounded-full px-4 py-2 text-sm font-semibold", active === c.slug ? "bg-ink-950 text-white" : "bg-ink-50 hover:bg-ink-100")}>{c.name}</Link>)}
        </nav>
        <form action={basePath} role="search" className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input name="q" defaultValue={q} placeholder="Search articles…" aria-label="Search articles" className="input pl-9" />
        </form>
      </div>
      <div className="mt-10">
        {posts.length === 0 ? <EmptyState title="No articles found" description={q ? "Try another search term." : "New articles are coming soon."} /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        )}
      </div>
      {pages > 1 && (
        <nav className="mt-10 flex justify-center gap-2" aria-label="Pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={`${basePath}?${new URLSearchParams({ ...(q ? { q } : {}), ...(n > 1 ? { page: String(n) } : {}) })}`} aria-current={n === page ? "page" : undefined}
              className={cn("flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold", n === page ? "border-brand-500 bg-brand-500 text-white" : "border-ink-200")}>{n}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
