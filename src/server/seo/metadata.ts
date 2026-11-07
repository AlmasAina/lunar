import type { Metadata } from "next";
import { siteUrl, absoluteUrl, SITE_NAME } from "@/lib/site";
import { cachedSettings } from "../cached";

export async function buildMetadata(opts: {
  title?: string | null;
  description?: string | null;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
  absoluteTitle?: boolean;
}): Promise<Metadata> {
  const { seo, site } = await cachedSettings(["seo", "site"]);
  const title = opts.title || seo.defaultTitle;
  const description = opts.description || seo.defaultDescription;
  const url = siteUrl(opts.path);
  const image = absoluteUrl(opts.image || site.defaultOgImage) || siteUrl("/opengraph-image");
  const fullTitle = opts.absoluteTitle || !opts.title ? title : seo.titleTemplate.replace("%s", title);
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle, description, url, siteName: SITE_NAME, type: opts.type || "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
