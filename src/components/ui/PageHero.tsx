import type { ReactNode } from "react";
import { SmartImage } from "./SmartImage";

export function PageHero({ eyebrow, title, subtitle, image, children }: { eyebrow?: string; title: string; subtitle?: string; image?: string | null; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink-950 text-white">
      {image && <SmartImage src={image} alt="" className="opacity-30" priority sizes="100vw" />}
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="container relative py-16 md:py-24">
        {children}
        {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
        <h1 className="mt-4 max-w-4xl text-4xl font-black text-white md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-5 max-w-2xl text-lg text-ink-300">{subtitle}</p>}
      </div>
      <div className="hazard h-1.5 w-full opacity-90" />
    </section>
  );
}
