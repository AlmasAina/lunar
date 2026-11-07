import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const isProd = siteUrl().includes("janlunarindustries.com");
  return {
    rules: isProd
      ? [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/media/private"] }]
      : [{ userAgent: "*", disallow: "/" }], // never index preview / dev environments
    sitemap: siteUrl("/sitemap.xml"),
    host: siteUrl(),
  };
}
