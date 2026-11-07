import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items, dark }: { items: { name: string; path?: string }[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className={dark ? "h-3.5 w-3.5 text-ink-400" : "h-3.5 w-3.5 text-ink-300"} />}
            {it.path && i < items.length - 1 ? (
              <Link href={it.path} className={dark ? "text-ink-300 hover:text-brand-400" : "text-ink-500 hover:text-brand-600"}>{it.name}</Link>
            ) : (
              <span aria-current="page" className={dark ? "text-white" : "text-ink-900"}>{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
