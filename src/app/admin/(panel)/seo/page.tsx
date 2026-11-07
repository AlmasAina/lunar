import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSetting } from "@/server/services/settings";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { RedirectManager } from "@/components/admin/RedirectManager";
import { SEO_FIELDS } from "@/components/admin/schemas";

export default async function SeoPage() {
  await requireAdminPage("ADMIN");
  const [seo, redirects, missingSeo, missingAlt] = await Promise.all([
    getSetting("seo"),
    prisma.redirect.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { published: true, OR: [{ seoDescription: null }, { seoDescription: "" }] }, select: { id: true, name: true }, take: 20 }),
    prisma.productMedia.count({ where: { type: "IMAGE", alt: "" } }),
  ]);
  return (
    <>
      <PageHeader title="SEO management" description="Site-wide metadata, redirects and an SEO health check. Per-product and per-post SEO is edited on each item." />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <SettingsEditor settingKey="seo" title="Global SEO settings" rootFields={SEO_FIELDS} initial={seo} inlineSave />
          <RedirectManager items={redirects} />
        </div>
        <aside className="space-y-4">
          <div className="card p-5 text-sm">
            <h2 className="font-bold">SEO health</h2>
            <ul className="mt-3 space-y-2">
              <li>✅ XML sitemap: <a href="/sitemap.xml" target="_blank" className="text-brand-600 underline">/sitemap.xml</a></li>
              <li>✅ Robots: <a href="/robots.txt" target="_blank" className="text-brand-600 underline">/robots.txt</a></li>
              <li>✅ Structured data: Organization, WebSite, Product, Article, BreadcrumbList</li>
              <li>{missingAlt === 0 ? "✅ All product images have alt text" : `⚠️ ${missingAlt} product images without alt text`}</li>
              <li>{missingSeo.length === 0 ? "✅ All published products have meta descriptions" : `ℹ️ ${missingSeo.length} published products use the short description as meta description`}</li>
            </ul>
            {missingSeo.length > 0 && <ul className="mt-3 space-y-1 text-xs">{missingSeo.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}#seo`} className="text-brand-600 hover:underline">{p.name}</Link></li>)}</ul>}
          </div>
        </aside>
      </div>
    </>
  );
}
