"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={i}>
            <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold hover:text-brand-600">
              {it.q}
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300", on ? "rotate-45 bg-brand-500 text-white" : "bg-ink-50")}><Plus className="h-4 w-4" /></span>
            </button>
            <div className={cn("grid transition-all duration-300 ease-out", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <p className="overflow-hidden px-6 text-sm leading-relaxed text-ink-600"><span className="block pb-5">{it.a}</span></p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
