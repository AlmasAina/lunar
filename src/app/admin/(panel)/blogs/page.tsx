import Link from "next/link";
import { Plus, Pencil, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { DeleteButton } from "@/components/admin/RowActions";
import { formatDate } from "@/lib/utils";

export default async function AdminBlogs() {
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { categories: true } });
  const now = new Date();
  return (
    <>
      <PageHeader title="Blog posts" description={`${posts.length} posts`} actions={<Link href="/admin/blogs/new" className="btn-primary" data-testid="new-post"><Plus className="h-4 w-4" />New post</Link>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Categories</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Publish date</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-ink-100">
            {posts.length === 0 && <tr><td colSpan={5} className="px-4 py-16 text-center text-ink-500">No posts yet.</td></tr>}
            {posts.map((p) => {
              const status = p.status === "PUBLISHED" && p.publishedAt && p.publishedAt > now ? "SCHEDULED" : p.status;
              return (
                <tr key={p.id} className="hover:bg-ink-50/60">
                  <td className="px-4 py-3"><Link href={`/admin/blogs/${p.id}`} className="font-semibold hover:text-brand-600">{p.title}</Link><p className="text-xs text-ink-400">/blogs/{p.slug}</p></td>
                  <td className="px-4 py-3 text-ink-600">{p.categories.map((c) => c.name).join(", ") || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={status} /></td>
                  <td className="px-4 py-3 text-ink-600">{formatDate(p.publishedAt) || "—"}</td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1">
                    <Link href={`/admin/blogs/${p.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><Pencil className="h-3.5 w-3.5" />Edit</Link>
                    <Link href={status === "PUBLISHED" ? `/blogs/${p.slug}` : `/api/admin/preview?type=blog&slug=${p.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-ink-100"><ExternalLink className="h-3.5 w-3.5" />{status === "PUBLISHED" ? "View" : "Preview"}</Link>
                    <DeleteButton url={`/api/admin/blogs/${p.id}`} confirmText={`Delete “${p.title}”?`} />
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
