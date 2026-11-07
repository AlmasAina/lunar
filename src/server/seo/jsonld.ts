import { siteUrl, absoluteUrl, SITE_NAME } from "@/lib/site";

type Contact = { companyName: string; email: string; phone: string; address: string };
type Social = Record<string, string>;

export function organizationLd(contact: Contact, social: Social, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": siteUrl("/#organization"),
    name: contact.companyName || SITE_NAME,
    url: siteUrl(),
    logo: siteUrl("/brand/logo.svg"),
    description,
    email: contact.email || undefined,
    telephone: contact.phone || undefined,
    address: contact.address ? { "@type": "PostalAddress", streetAddress: contact.address.replace(/\n/g, ", ") } : undefined,
    sameAs: Object.values(social).filter((v) => /^https?:\/\//.test(v)),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteUrl("/products")}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: siteUrl(it.path) })),
  };
}

/** Product schema WITHOUT offers/price/ratings — we never publish prices or fabricated reviews. */
export function productLd(p: {
  name: string; slug: string; description: string; images: string[]; category?: string | null; sku?: string | null;
  specs: { label: string; value: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url: siteUrl(`/products/${p.slug}`),
    description: p.description,
    image: p.images.map((i) => absoluteUrl(i)).filter(Boolean),
    category: p.category || undefined,
    sku: p.sku || undefined,
    brand: { "@type": "Brand", name: SITE_NAME },
    manufacturer: { "@id": siteUrl("/#organization") },
    additionalProperty: p.specs.slice(0, 30).map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
  };
}

export function articleLd(p: { title: string; slug: string; description: string; image?: string | null; publishedAt?: Date | null; updatedAt: Date; author: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    image: p.image ? [absoluteUrl(p.image)] : undefined,
    datePublished: p.publishedAt?.toISOString(),
    dateModified: p.updatedAt.toISOString(),
    author: { "@type": "Organization", name: p.author },
    publisher: { "@id": siteUrl("/#organization") },
    mainEntityOfPage: siteUrl(`/blogs/${p.slug}`),
  };
}

export function faqLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}
