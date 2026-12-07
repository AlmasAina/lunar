import Link from "next/link";
import { ArrowRight, CheckCircle2, Quote, Upload, Ruler, Palette } from "lucide-react";
import { cachedSettings, cachedCategories } from "@/server/cached";
import { listFeaturedProducts } from "@/server/services/products";
import { listLivePosts } from "@/server/services/blogs";
import { buildMetadata } from "@/server/seo/metadata";
import { ProductCard } from "@/components/site/ProductCard";
import { PostCard } from "@/components/site/PostCard";
import { SmartImage } from "@/components/ui/SmartImage";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { LogoMark } from "@/components/ui/Logo";
import { CountUp, Parallax, SplitWords, Tilt } from "@/components/ui/Motion";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqLd } from "@/server/seo/jsonld";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { seo } = await cachedSettings(["seo"]);
  return buildMetadata({ title: seo.defaultTitle, absoluteTitle: true, description: seo.defaultDescription, path: "/" });
}

export default async function HomePage() {
  const [{ home }, categories, featured, posts] = await Promise.all([
    cachedSettings(["home"]),
    cachedCategories(),
    listFeaturedProducts(8),
    listLivePosts({ perPage: 3 }),
  ]);
  const faqs = home.faq.show ? await prisma.faq.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 8 }) : [];
  const h = home;
  const visibleCats = categories.filter((c) => c.productCount > 0);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="grid-bg absolute inset-0" />
        <Parallax speed={0.25} className="pointer-events-none absolute -left-40 top-20"><div className="h-[500px] w-[500px] rounded-full bg-brand-500/15 blur-[120px]" /></Parallax>
        <Parallax speed={-0.1} className="pointer-events-none absolute right-10 top-10"><div className="h-64 w-64 rounded-full bg-brand-600/10 blur-[90px]" /></Parallax>
        <div className="container relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:py-28">
          <div className="animate-fade-up">
            <p className="eyebrow">{h.hero.eyebrow}</p>
            <h1 className="mt-5 text-4xl font-black leading-[1.05] text-white sm:text-5xl lg:text-6xl xl:text-7xl">
              <SplitWords text={h.hero.title} /> <SplitWords text={h.hero.highlight} delay={h.hero.title.split(" ").length * 70 + 80} className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent [&_span]:bg-gradient-to-r [&_span]:from-brand-400 [&_span]:to-brand-600 [&_span]:bg-clip-text" />
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">{h.hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {h.hero.primaryCta.label && <Link href={h.hero.primaryCta.href || "/products"} className="btn-primary px-7 py-3.5 text-base">{h.hero.primaryCta.label}<ArrowRight className="h-5 w-5" /></Link>}
              {h.hero.secondaryCta.label && <Link href={h.hero.secondaryCta.href || "/request-quote"} className="btn-ghost-light px-7 py-3.5 text-base">{h.hero.secondaryCta.label}</Link>}
            </div>
            {h.hero.stats.length > 0 && (
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
                {h.hero.stats.map((s) => (
                  <div key={s.label}><dt className="sr-only">{s.label}</dt><dd className="font-display text-3xl font-black text-white"><CountUp value={s.value} /></dd><p className="mt-1 text-xs text-ink-400">{s.label}</p></div>
                ))}
              </dl>
            )}
          </div>
          <div className="relative animate-fade-up [animation-delay:150ms]">
            <div aria-hidden className="absolute -inset-6 -z-0 rounded-[2.5rem] border border-dashed border-brand-500/30 animate-spin-slow" />
            <div className="relative aspect-[4/5] animate-float-slow overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900 shadow-2xl sm:aspect-[5/5]">
              <SmartImage src={h.hero.image || featured[0]?.media[0]?.url} alt={h.hero.image ? `${h.hero.title} ${h.hero.highlight}` : featured[0]?.media[0]?.alt || "Janlunar Industries products"} priority sizes="(max-width: 1024px) 100vw, 50vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent" />
              {featured[0] && (
                <Link href={`/products/${featured[0].slug}`} className="absolute inset-x-5 bottom-5 flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-950/70 p-4 backdrop-blur-md transition hover:border-brand-500">
                  <LogoMark className="h-11 w-11 shrink-0" />
                  <div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-widest text-brand-400">Featured</p><p className="truncate font-bold">{featured[0].name}</p></div>
                  <ArrowRight className="h-5 w-5 text-brand-400" />
                </Link>
              )}
            </div>
            <div className="absolute -right-3 -top-3 hidden animate-float rounded-2xl bg-brand-500 px-5 py-4 shadow-glow sm:block">
              <p className="font-display text-2xl font-black">OEM</p><p className="text-xs font-semibold">Custom manufacturing</p>
            </div>
          </div>
        </div>
        {h.trust.items.length > 0 && (
          <div className="relative border-t border-white/10 bg-ink-900/60 py-5">
            <div className="container flex items-center gap-8 overflow-hidden">
              <p className="hidden shrink-0 text-xs font-bold uppercase tracking-widest text-ink-400 md:block">{h.trust.title}</p>
              <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
                <div className="flex w-max animate-marquee gap-10">
                  {[...h.trust.items, ...h.trust.items].map((t, i) => (
                    <span key={i} className="flex items-center gap-3 whitespace-nowrap font-display text-lg font-bold text-ink-300"><span className="h-1.5 w-1.5 rotate-45 bg-brand-500" />{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      {visibleCats.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div><p className="eyebrow">Catalog</p><h2 className="section-title mt-3">{h.categories.title}</h2><p className="mt-3 text-ink-500">{h.categories.subtitle}</p></div>
              <Link href="/products" className="btn-outline">All products <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleCats.slice(0, 8).map((c, i) => (
                <Reveal key={c.id} delay={i * 60}>
                  <Link href={`/products/category/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink-900">
                    <SmartImage src={c.image} alt={c.name} sizes="(max-width: 640px) 100vw, 25vw" className="transition duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">{c.productCount} products</p>
                      <h3 className="mt-1 text-2xl font-bold text-white">{c.name}</h3>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white/80 transition group-hover:gap-2 group-hover:text-brand-400">Explore <ArrowRight className="h-4 w-4" /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="section bg-ink-50">
          <div className="container">
            <Reveal className="text-center"><p className="eyebrow justify-center">Featured</p><h2 className="section-title mt-3">{h.featured.title}</h2><p className="mx-auto mt-3 max-w-2xl text-ink-500">{h.featured.subtitle}</p></Reveal>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 70}><Tilt className="h-full rounded-2xl"><ProductCard product={p} /></Tilt></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* CAPABILITIES */}
      <section className="section relative overflow-hidden bg-ink-950 text-white">
        <div className="grid-bg absolute inset-0" />
        <div className="container relative grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">{h.capabilities.eyebrow}</p>
            <h2 className="section-title mt-3 text-white">{h.capabilities.title}</h2>
            <p className="mt-5 text-lg text-ink-300">{h.capabilities.description}</p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {h.capabilities.items.map((c) => (
                <div key={c.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-brand-500/60 hover:bg-white/[0.06]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400"><Icon name={c.icon} className="h-5 w-5" /></span>
                  <h3 className="mt-4 text-lg font-bold text-white">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-ink-400">{c.description}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={120} className="relative">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900">
              <SmartImage src={h.capabilities.image || featured[1]?.media[0]?.url} alt={h.capabilities.title} sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
            <div className="hazard absolute -bottom-4 -left-4 h-24 w-24 rounded-2xl opacity-90" />
          </Reveal>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="section">
        <div className="container">
          <Reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow justify-center">Why Janlunar</p><h2 className="section-title mt-3">{h.why.title}</h2><p className="mt-3 text-ink-500">{h.why.subtitle}</p></Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {h.why.items.map((w, i) => (
              <Reveal key={w.title} delay={i * 80}>
                <div className="group h-full rounded-2xl border border-ink-100 p-7 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-glow">
                  <span className="font-display text-sm font-black text-brand-500">0{i + 1}</span>
                  <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-ink-950 text-brand-400 transition group-hover:bg-brand-500 group-hover:text-white"><Icon name={w.icon} className="h-6 w-6" /></span>
                  <h3 className="mt-5 text-xl font-bold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{w.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      {h.process.steps.length > 0 && (
        <section className="section relative overflow-hidden bg-ink-950 text-white">
          <div className="grid-bg absolute inset-0" />
          <div className="container relative">
            <Reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow justify-center">How it works</p><h2 className="section-title mt-3 text-white">{h.process.title}</h2><p className="mt-3 text-ink-300">{h.process.subtitle}</p></Reveal>
            <Reveal className="relative mt-14">
              <svg aria-hidden className="absolute left-0 right-0 top-8 hidden h-2 w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 2"><line x1="5" y1="1" x2="95" y2="1" stroke="#F26B1D" strokeWidth=".4" strokeDasharray="100" strokeDashoffset="100" className="animate-draw" /></svg>
              <ol className="stagger relative grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
                {h.process.steps.map((st, i) => (
                  <li key={i} className="text-center" style={{ animationDelay: `${i * 150}ms` }}>
                    <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-glow">
                      <span className="absolute inset-0 rounded-2xl bg-brand-500 animate-pulse-ring" style={{ animationDelay: `${i * 400}ms` }} />
                      <Icon name={st.icon} className="relative h-7 w-7" />
                    </span>
                    <p className="mt-4 font-display text-xs font-black tracking-widest text-brand-400">STEP {i + 1}</p>
                    <h3 className="mt-1 text-lg font-bold text-white">{st.title}</h3>
                    <p className="mt-1 text-sm text-ink-400">{st.description}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>
      )}

      {/* CUSTOM CTA */}
      <section className="pb-16 md:pb-24">
        <div className="container">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-700 text-white">
            <div className="grid-bg absolute inset-0 opacity-30" />
            <div className="relative grid items-center gap-10 p-8 md:p-14 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <h2 className="text-3xl font-black text-white md:text-5xl">{h.customCta.title}</h2>
                <p className="mt-4 max-w-xl text-lg text-white/85">{h.customCta.description}</p>
                <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
                  <span className="flex items-center gap-2"><Upload className="h-4 w-4" />Upload your logo</span>
                  <span className="flex items-center gap-2"><Palette className="h-4 w-4" />Choose colours & finishes</span>
                  <span className="flex items-center gap-2"><Ruler className="h-4 w-4" />Sizes & specifications</span>
                </div>
                <Link href={h.customCta.buttonHref || "/request-quote"} className="btn mt-8 bg-ink-950 px-7 py-3.5 text-base text-white hover:bg-ink-800">{h.customCta.buttonLabel}<ArrowRight className="h-5 w-5" /></Link>
              </div>
              <div className="relative hidden aspect-square overflow-hidden rounded-2xl border border-white/20 lg:col-span-2 lg:block">
                <SmartImage src={h.customCta.image || featured[2]?.media[0]?.url} alt={h.customCta.title} sizes="40vw" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TRUST INDICATORS & TESTIMONIALS */}
      <section className="section bg-ink-50">
        <div className="container">
          <Reveal className="text-center"><p className="eyebrow justify-center">Trust</p><h2 className="section-title mt-3">{h.indicators.title}</h2></Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {h.indicators.items.map((it, i) => (
              <Reveal key={it.label} delay={i * 70}>
                <div className="flex h-full items-start gap-4 rounded-2xl bg-white p-6 shadow-card">
                  <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-brand-500" />
                  <div><p className="font-display text-2xl font-black"><CountUp value={it.value} /></p><p className="mt-1 text-sm text-ink-500">{it.label}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
          {h.testimonials.items.length > 0 && (
            <>
              <h3 className="mt-20 text-center text-2xl font-bold md:text-3xl">{h.testimonials.title}</h3>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {h.testimonials.items.map((t, i) => (
                  <Reveal key={i} delay={i * 80}>
                    <figure className="h-full rounded-2xl border border-ink-100 bg-white p-7">
                      <Quote className="h-8 w-8 text-brand-500" />
                      <blockquote className="mt-4 text-ink-700">“{t.quote}”</blockquote>
                      <figcaption className="mt-5 border-t border-ink-100 pt-4 text-sm"><span className="font-bold">{t.name}</span><span className="block text-ink-500">{[t.role, t.company].filter(Boolean).join(", ")}</span></figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="section">
          <div className="container grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <p className="eyebrow">FAQ</p>
              <h2 className="section-title mt-3">{h.faq.title}</h2>
              <p className="mt-4 text-ink-500">Can&apos;t find your answer? Ask our assistant or contact our sales team.</p>
              <Link href="/contact" className="btn-dark mt-6">Contact sales <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
            <Reveal delay={100}><FaqAccordion items={faqs.map((f) => ({ q: f.question, a: f.answer }))} /></Reveal>
          </div>
          <JsonLd data={faqLd(faqs)} />
        </section>
      )}

      {/* BLOG */}
      {posts.items.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div><p className="eyebrow">Blog</p><h2 className="section-title mt-3">{h.blog.title}</h2><p className="mt-3 text-ink-500">{h.blog.subtitle}</p></div>
              <Link href="/blogs" className="btn-outline">All articles <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {posts.items.map((p, i) => <Reveal key={p.id} delay={i * 80}><PostCard post={p} /></Reveal>)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
