"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ChevronDown, ArrowRight, Phone, Mail } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

type Cat = { name: string; slug: string; productCount: number };

const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products", mega: true },
  { href: "/about", label: "About Us" },
  { href: "/blogs", label: "Blogs" },
  { href: "/contact", label: "Contact" },
];

export function Header({ categories, announcement, phone, email }: { categories: Cat[]; announcement?: string; phone?: string; email?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); setMega(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {announcement && (
        <div className="bg-ink-950 text-xs text-ink-300">
          <div className="container flex h-9 items-center justify-between gap-4">
            <p className="truncate"><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-brand-500 align-middle" />{announcement}</p>
            <div className="hidden items-center gap-5 md:flex">
              {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-1.5 hover:text-brand-400"><Phone className="h-3.5 w-3.5" />{phone}</a>}
              {email && <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-brand-400"><Mail className="h-3.5 w-3.5" />{email}</a>}
            </div>
          </div>
        </div>
      )}
      <header className={cn("sticky top-0 z-40 border-b transition-all duration-300", scrolled ? "border-ink-100 bg-white/90 shadow-sm backdrop-blur-xl" : "border-transparent bg-white")}>
        <div className="container flex h-[72px] items-center justify-between gap-6">
          <Link href="/" aria-label="Janlunar Industries — Home"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((n) =>
              n.mega ? (
                <div key={n.href} className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
                  <Link href={n.href} className={cn("flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold transition", active(n.href) ? "text-brand-600" : "text-ink-700 hover:text-brand-600")} aria-haspopup="true" aria-expanded={mega} onFocus={() => setMega(true)}>
                    {n.label}<ChevronDown className={cn("h-4 w-4 transition", mega && "rotate-180")} />
                  </Link>
                  {mega && categories.length > 0 && (
                    <div className="absolute left-1/2 top-full w-[520px] -translate-x-1/2 pt-3 animate-scale-in">
                      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-ink-100 bg-white p-3 shadow-card">
                        {categories.map((c) => (
                          <Link key={c.slug} href={`/products/category/${c.slug}`} className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-brand-50">
                            <span className="font-medium text-ink-800 group-hover:text-brand-700">{c.name}</span>
                            <span className="text-xs text-ink-400">{c.productCount}</span>
                          </Link>
                        ))}
                        <Link href="/products" className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-ink-700">
                          View all products <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link key={n.href} href={n.href} className={cn("relative rounded-lg px-4 py-2 text-sm font-semibold transition", active(n.href) ? "text-brand-600" : "text-ink-700 hover:text-brand-600")}>
                  {n.label}
                </Link>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/request-quote" className="btn-primary hidden sm:inline-flex">Request a Quote</Link>
            <button className="rounded-lg p-2 text-ink-900 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-ink-950 p-6 text-white animate-scale-in">
            <div className="flex items-center justify-between">
              <Logo dark />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-2 hover:bg-white/10"><X className="h-6 w-6" /></button>
            </div>
            <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className={cn("rounded-xl px-4 py-3 text-lg font-semibold", active(n.href) ? "bg-brand-500 text-white" : "hover:bg-white/5")}>{n.label}</Link>
              ))}
            </nav>
            {categories.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-6">
                <p className="mb-2 px-4 text-xs font-bold uppercase tracking-widest text-ink-400">Categories</p>
                {categories.slice(0, 8).map((c) => (
                  <Link key={c.slug} href={`/products/category/${c.slug}`} className="block rounded-lg px-4 py-2 text-sm text-ink-300 hover:text-brand-400">{c.name}</Link>
                ))}
              </div>
            )}
            <Link href="/request-quote" className="btn-primary mt-auto">Request a Quote</Link>
          </div>
        </div>
      )}
    </>
  );
}
