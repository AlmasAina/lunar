import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/server/services/products";

type Props = {
  basePath: string;
  items: ProductCardData[];
  total: number;
  page: number;
  pages: number;
  q?: string;
  sort?: string;
  customizable?: boolean;
  categories: { name: string; slug: string; productCount: number }[];
  activeCategory?: string;
  lockCategory?: boolean;
};

function qs(params: Record<string, string | number | undefined | boolean>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== "" && v !== false) sp.set(k, String(v)); });
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** Server-rendered catalog with search, category filter, customization filter, sorting and pagination (works without JS). */
export function ProductBrowser({ basePath, items, total, page, pages, q, sort, customizable, categories, activeCategory, lockCategory }: Props) {
  const hasFilters = !!(q || customizable || (!lockCategory && activeCategory) || sort);
  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-6">
        <form action={basePath} method="get" role="search" className="space-y-4 rounded-2xl border border-ink-100 p-5">
          <div className="flex items-center gap-2 text-sm font-bold"><SlidersHorizontal className="h-4 w-4 text-brand-500" />Search & filter</div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input name="q" defaultValue={q} placeholder="Search products…" className="input pl-9" aria-label="Search products" />
          </div>
          {!lockCategory && (
            <div>
              <label className="label" htmlFor="f-cat">Category</label>
              <select id="f-cat" name="category" defaultValue={activeCategory || ""} className="input">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.productCount})</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label" htmlFor="f-sort">Sort by</label>
            <select id="f-sort" name="sort" defaultValue={sort || ""} className="input">
              <option value="">Featured</option><option value="newest">Newest</option><option value="name">Name (A–Z)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="customizable" value="1" defaultChecked={customizable} className="h-4 w-4 rounded accent-brand-500" />Customizable only</label>
          <button className="btn-primary w-full">Apply filters</button>
          {hasFilters && <Link href={basePath} className="flex items-center justify-center gap-1 text-xs font-semibold text-ink-500 hover:text-brand-600"><X className="h-3.5 w-3.5" />Clear filters</Link>}
        </form>
        <nav aria-label="Product categories" className="hidden rounded-2xl border border-ink-100 p-5 lg:block">
          <p className="mb-3 text-sm font-bold">Categories</p>
          <ul className="space-y-1 text-sm">
            <li><Link href="/products" className={cn("flex justify-between rounded-lg px-3 py-2 hover:bg-ink-50", !activeCategory && "bg-brand-50 font-semibold text-brand-700")}>All products</Link></li>
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/products/category/${c.slug}`} className={cn("flex justify-between rounded-lg px-3 py-2 hover:bg-ink-50", activeCategory === c.slug && "bg-brand-50 font-semibold text-brand-700")}>{c.name}<span className="text-ink-400">{c.productCount}</span></Link></li>
            ))}
          </ul>
        </nav>
      </aside>
      <div>
        <p className="mb-5 text-sm text-ink-500" aria-live="polite">{total} product{total === 1 ? "" : "s"}{q ? <> matching “<strong className="text-ink-800">{q}</strong>”</> : null}</p>
        {items.length === 0 ? (
          <EmptyState title="No products found" description="Try a different search term or clear the filters. You can also send us a custom inquiry — we manufacture to specification." action={<Link href="/request-quote" className="btn-primary">Send a custom inquiry</Link>} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 3} />)}
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={`${basePath}${qs({ q, sort, customizable: customizable ? 1 : undefined, category: lockCategory ? undefined : activeCategory, page: n > 1 ? n : undefined })}`}
                aria-current={n === page ? "page" : undefined}
                className={cn("flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold", n === page ? "border-brand-500 bg-brand-500 text-white" : "border-ink-200 hover:border-brand-500")}>{n}</Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
