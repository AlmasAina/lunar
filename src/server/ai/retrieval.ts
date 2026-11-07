import { prisma } from "@/lib/db";
import { stripHtml, truncate } from "@/lib/sanitize";
import type { CustomizationOption, SpecRow } from "@/lib/types";
import { liveWhere } from "../services/blogs";

const STOP = new Set(
  "a an the and or of for to in on with without is are do does you your we our have has can could would i me my need want looking any some about what which who how much many please hi hello hey there this that it its be by from at as available offer provide sell make get show tell".split(" "),
);

export function tokenize(text: string): string[] {
  return (text.toLowerCase().normalize("NFKD").match(/[a-z0-9]+/g) || [])
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

function stem(t: string): string {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("es") && /(sh|ch|x|ss)es$/.test(t)) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

export type RetrievedProduct = {
  id: string; name: string; slug: string; shortDescription: string; category: string | null;
  image: string | null; imageAlt: string; availableQuantity: number | null; quantityNote: string | null;
  moq: number | null; unit: string; bulkInfo: string | null; customizationEnabled: boolean;
  customization: { label: string; type: string; options: string[] }[]; specifications: SpecRow[]; description: string;
  score: number;
};

function scoreText(tokens: string[], fields: { text: string; weight: number }[]): number {
  let score = 0;
  for (const tok of tokens) {
    for (const f of fields) {
      const words = tokenize(f.text);
      if (words.includes(tok)) score += f.weight;
      else if (tok.length >= 4 && words.some((w) => w.startsWith(tok) || tok.startsWith(w) && w.length >= 4)) score += f.weight * 0.5;
    }
  }
  return score;
}

export async function searchProducts(query: string, limit = 4, opts: { customizationOnly?: boolean } = {}): Promise<RetrievedProduct[]> {
  const tokens = [...new Set(tokenize(query))];
  const products = await prisma.product.findMany({
    where: { published: true, ...(opts.customizationOnly ? { customizationEnabled: true } : {}) },
    include: { category: true, media: { where: { type: "IMAGE" }, orderBy: { sortOrder: "asc" }, take: 1 } },
    take: 1000,
  });
  const mapped = products.map((p) => {
    const opts = (p.customizationOptions as CustomizationOption[]) || [];
    const specs = (p.specifications as SpecRow[]) || [];
    const description = truncate(stripHtml(p.description), 900);
    const score = tokens.length
      ? scoreText(tokens, [
          { text: p.name, weight: 6 },
          { text: p.category?.name || "", weight: 4 },
          { text: p.shortDescription, weight: 3 },
          { text: opts.map((o) => `${o.label} ${o.options.join(" ")}`).join(" "), weight: 2 },
          { text: specs.map((s) => `${s.label} ${s.value}`).join(" "), weight: 1.5 },
          { text: description, weight: 1 },
        ])
      : p.featured ? 1 : 0.5;
    return {
      id: p.id, name: p.name, slug: p.slug, shortDescription: p.shortDescription, category: p.category?.name ?? null,
      image: p.media[0]?.url ?? null, imageAlt: p.media[0]?.alt || p.name,
      availableQuantity: p.availableQuantity, quantityNote: p.quantityNote, moq: p.moq, unit: p.unit, bulkInfo: p.bulkInfo,
      customizationEnabled: p.customizationEnabled,
      customization: p.customizationEnabled ? opts.map((o) => ({ label: o.label, type: o.type, options: o.options })) : [],
      specifications: specs.slice(0, 12), description, score,
    };
  });
  return mapped.filter((m) => m.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function searchPosts(query: string, limit = 2) {
  const tokens = [...new Set(tokenize(query))];
  if (!tokens.length) return [];
  const posts = await prisma.blogPost.findMany({ where: liveWhere(), select: { title: true, slug: true, excerpt: true, content: true }, take: 300 });
  return posts
    .map((p) => ({ title: p.title, slug: p.slug, excerpt: p.excerpt, score: scoreText(tokens, [{ text: p.title, weight: 4 }, { text: p.excerpt, weight: 2 }, { text: truncate(stripHtml(p.content), 2000), weight: 0.5 }]) }))
    .filter((p) => p.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export async function searchFaqs(query: string, limit = 2) {
  const tokens = [...new Set(tokenize(query))];
  if (!tokens.length) return [];
  const faqs = await prisma.faq.findMany({ where: { published: true } });
  return faqs
    .map((f) => ({ question: f.question, answer: f.answer, score: scoreText(tokens, [{ text: f.question, weight: 3 }, { text: f.answer, weight: 1 }]) }))
    .filter((f) => f.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export async function listCategoriesBrief() {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true, _count: { select: { products: { where: { published: true } } } } },
  });
  return cats.filter((c) => c._count.products > 0).map((c) => ({ name: c.name, slug: c.slug, count: c._count.products }));
}
