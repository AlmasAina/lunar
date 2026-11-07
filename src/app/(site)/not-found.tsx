import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-28 text-center text-white">
      <div className="grid-bg absolute inset-0" />
      <div className="container relative">
        <LogoMark className="mx-auto h-20 w-20" />
        <p className="mt-6 font-display text-8xl font-black text-brand-500">404</p>
        <h1 className="mt-2 text-3xl font-bold text-white">This page could not be found</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-300">The page may have moved or no longer exists. Try our product catalog or get in touch.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Go to homepage</Link>
          <Link href="/products" className="btn-ghost-light">Browse products</Link>
          <Link href="/contact" className="btn-ghost-light">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
