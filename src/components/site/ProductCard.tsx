import Link from "next/link";
import { ArrowRight, Boxes, Sparkles } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatNumber } from "@/lib/utils";
import type { ProductCardData } from "@/server/services/products";

export function quantityLabel(p: { availableQuantity: number | null; quantityNote: string | null; unit: string }) {
  if (p.availableQuantity !== null && p.availableQuantity !== undefined) {
    return p.availableQuantity > 0 ? `${formatNumber(p.availableQuantity)} ${p.unit} available` : "Made to order";
  }
  return p.quantityNote || "Bulk quantities on request";
}

export function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const img = product.media[0];
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-glow">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-ink-900" tabIndex={-1} aria-hidden="true">
        <SmartImage src={img?.url} alt={img?.alt || product.name} priority={priority} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="transition duration-700 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.category && <span className="rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{product.category.name}</span>}
          {product.customizationEnabled && <span className="flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-semibold text-white"><Sparkles className="h-3 w-3" />Customizable</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-brand-600">{product.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-500">{product.shortDescription}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-ink-600">
          <span className="flex items-center gap-1.5"><Boxes className="h-4 w-4 text-brand-500" />{quantityLabel(product)}</span>
          {product.moq ? <span className="rounded bg-ink-50 px-2 py-0.5">MOQ {formatNumber(product.moq)} {product.unit}</span> : null}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 pt-1 mt-auto">
          <Link href={`/products/${product.slug}`} className="btn-outline btn-sm">View Details</Link>
          <Link href={`/request-quote?product=${product.slug}`} className="btn-primary btn-sm">Request a Quote <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
    </article>
  );
}
