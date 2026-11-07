import Link from "next/link";
import { ArrowRight, Target, Eye, Award } from "lucide-react";
import { cachedSettings } from "@/server/cached";
import { buildMetadata } from "@/server/seo/metadata";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SmartImage } from "@/components/ui/SmartImage";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbLd } from "@/server/seo/jsonld";
import { videoEmbedUrl } from "@/lib/video";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { about } = await cachedSettings(["about"]);
  return buildMetadata({ title: "About Us", description: about.hero.subtitle, path: "/about", image: about.hero.image || about.intro.image });
}

export default async function AboutPage() {
  const { about: a } = await cachedSettings(["about"]);
  const embed = a.video.url ? videoEmbedUrl(a.video.url) : null;
  return (
    <>
      <PageHero eyebrow={a.hero.eyebrow} title={a.hero.title} subtitle={a.hero.subtitle} image={a.hero.image}>
        <Breadcrumbs dark items={[{ name: "Home", path: "/" }, { name: "About Us" }]} />
      </PageHero>

      <section className="section">
        <div className="container grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Introduction</p>
            <h2 className="section-title mt-3">{a.intro.title}</h2>
            <div className="prose-brand mt-6" dangerouslySetInnerHTML={{ __html: a.intro.body }} />
          </Reveal>
          <Reveal delay={100} className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink-900">
            <SmartImage src={a.intro.image} alt={a.intro.title} sizes="(max-width: 1024px) 100vw, 50vw" />
          </Reveal>
        </div>
      </section>

      <section className="bg-ink-950 py-16 text-white md:py-20">
        <div className="container grid gap-6 md:grid-cols-2">
          {[{ icon: Target, ...a.mission }, { icon: Eye, ...a.vision }].map((b) => (
            <Reveal key={b.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">
              <b.icon className="h-10 w-10 text-brand-500" />
              <h2 className="mt-5 text-2xl font-bold text-white md:text-3xl">{b.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-ink-300">{b.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {a.history.items.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal className="text-center"><p className="eyebrow justify-center">History</p><h2 className="section-title mt-3">{a.history.title}</h2></Reveal>
            <ol className="relative mx-auto mt-14 max-w-3xl border-l-2 border-brand-500/30 pl-8">
              {a.history.items.map((h, i) => (
                <Reveal as="li" key={i} delay={i * 80} className="relative pb-10 last:pb-0">
                  <span className="absolute -left-[41px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 ring-4 ring-brand-100" />
                  <p className="font-display text-sm font-black uppercase tracking-widest text-brand-600">{h.year}</p>
                  <h3 className="mt-1 text-xl font-bold">{h.title}</h3>
                  <p className="mt-1 text-ink-500">{h.description}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section bg-ink-50">
        <div className="container">
          <Reveal><p className="eyebrow">Capabilities</p><h2 className="section-title mt-3">{a.capabilities.title}</h2></Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {a.capabilities.items.map((c, i) => (
              <Reveal key={c.title} delay={i * 70} className="rounded-2xl bg-white p-7 shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-950 text-brand-400"><Icon name={c.icon} className="h-6 w-6" /></span>
                <h3 className="mt-5 text-lg font-bold">{c.title}</h3>
                <p className="mt-2 text-sm text-ink-500">{c.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Quality Assurance</p>
            <h2 className="section-title mt-3">{a.quality.title}</h2>
            <div className="prose-brand mt-6" dangerouslySetInnerHTML={{ __html: a.quality.body }} />
            {a.quality.certifications.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {a.quality.certifications.map((c) => (
                  <div key={c.name} className="flex gap-4 rounded-xl border border-ink-100 p-4">
                    {c.image ? <div className="relative h-14 w-14 shrink-0"><SmartImage src={c.image} alt={c.name} sizes="56px" className="object-contain" /></div> : <Award className="h-10 w-10 shrink-0 text-brand-500" />}
                    <div><p className="font-bold">{c.name}</p><p className="text-sm text-ink-500">{c.description}</p></div>
                  </div>
                ))}
              </div>
            )}
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow">Values</p>
            <h2 className="section-title mt-3">{a.values.title}</h2>
            <div className="mt-8 space-y-4">
              {a.values.items.map((v) => (
                <div key={v.title} className="flex gap-4 rounded-2xl border border-ink-100 p-5 transition hover:border-brand-200">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon name={v.icon} className="h-5 w-5" /></span>
                  <div><h3 className="font-bold">{v.title}</h3><p className="text-sm text-ink-500">{v.description}</p></div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-ink-950 text-white">
        <div className="container">
          <Reveal><p className="eyebrow">Industries</p><h2 className="section-title mt-3 text-white">{a.industries.title}</h2></Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.industries.items.map((ind, i) => (
              <Reveal key={ind.name} delay={i * 50} className="group rounded-2xl border border-white/10 p-6 transition hover:border-brand-500 hover:bg-brand-500/5">
                <p className="font-display text-sm font-black text-brand-500">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-xl font-bold text-white">{ind.name}</h3>
                <p className="mt-1 text-sm text-ink-400">{ind.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {(a.gallery.items.length > 0 || embed || a.video.url) && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">{a.gallery.title}</h2>
            {a.video.url && (
              <div className="relative mt-8 aspect-video overflow-hidden rounded-3xl bg-black">
                {embed ? <iframe src={embed} title={a.video.title || "Company video"} className="absolute inset-0 h-full w-full" allowFullScreen loading="lazy" /> : <video src={a.video.url} controls preload="metadata" className="absolute inset-0 h-full w-full" />}
              </div>
            )}
            {a.gallery.items.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
                {a.gallery.items.map((g, i) => (
                  <figure key={i} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-900">
                    <SmartImage src={g.image} alt={g.caption || "Janlunar Industries facility"} sizes="33vw" className="transition duration-700 group-hover:scale-105" />
                    {g.caption && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950 p-4 text-sm font-semibold text-white">{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {a.extraSections.map((s, i) => (
        <section key={i} className="section border-t border-ink-100">
          <div className="container grid items-center gap-12 lg:grid-cols-2">
            <div><h2 className="section-title">{s.title}</h2><div className="prose-brand mt-6" dangerouslySetInnerHTML={{ __html: s.body }} /></div>
            {s.image && <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><SmartImage src={s.image} alt={s.title} sizes="50vw" /></div>}
          </div>
        </section>
      ))}

      <section className="pb-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-700 p-10 text-center text-white md:p-16">
            <h2 className="text-3xl font-black text-white md:text-5xl">{a.cta.title}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">{a.cta.description}</p>
            <Link href={a.cta.buttonHref || "/request-quote"} className="btn mt-8 bg-ink-950 px-8 py-3.5 text-base text-white hover:bg-ink-800">{a.cta.buttonLabel}<ArrowRight className="h-5 w-5" /></Link>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])} />
    </>
  );
}
