import Link from "next/link";
import { Package, Eye, FileText, Inbox, Clock, MessageSquare, ArrowRight, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDate } from "@/lib/utils";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ forbidden?: string }> }) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [total, published, posts, newInq, pending, chats, unanswered, recentInq, activity] = await Promise.all([
    prisma.product.count(), prisma.product.count({ where: { published: true } }), prisma.blogPost.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.inquiry.count({ where: { status: { in: ["NEW", "IN_PROGRESS", "CONTACTED"] }, type: { in: ["QUOTE", "CHATBOT"] } } }),
    prisma.chatLog.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.chatLog.count({ where: { createdAt: { gte: weekAgo }, answered: false } }),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { admin: { select: { name: true } } } }),
  ]);
  const stats = [
    { label: "Total products", value: total, icon: Package, href: "/admin/products" },
    { label: "Published products", value: published, icon: Eye, href: "/admin/products?status=published" },
    { label: "Blog posts", value: posts, icon: FileText, href: "/admin/blogs" },
    { label: "New inquiries", value: newInq, icon: Inbox, href: "/admin/inquiries?status=NEW", accent: true },
    { label: "Pending quotations", value: pending, icon: Clock, href: "/admin/inquiries?status=pending" },
    { label: "Chats (7 days)", value: chats, icon: MessageSquare, href: "/admin/chatbot", sub: `${unanswered} unanswered` },
  ];
  return (
    <>
      {sp.forbidden && <p className="mb-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">You don&apos;t have permission to open that section.</p>}
      <PageHeader title={`Welcome back, ${admin.name.split(" ")[0]}`} description="Here's what's happening on janlunarindustries.com" actions={<><Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" />New product</Link><Link href="/admin/blogs/new" className="btn-outline"><Plus className="h-4 w-4" />New post</Link></>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 ${s.accent ? "bg-ink-950 text-white" : ""}`} data-testid={`stat-${s.label.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
            <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.accent ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-600"}`}><s.icon className="h-6 w-6" /></span>
            <div><p className={`text-3xl font-black ${s.accent ? "text-white" : ""}`}>{s.value}</p><p className={`text-sm ${s.accent ? "text-ink-300" : "text-ink-500"}`}>{s.label}{s.sub ? ` · ${s.sub}` : ""}</p></div>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Latest inquiries</h2><Link href="/admin/inquiries" className="flex items-center gap-1 text-sm font-semibold text-brand-600">View all<ArrowRight className="h-4 w-4" /></Link></div>
          {recentInq.length === 0 ? <p className="py-10 text-center text-sm text-ink-500">No inquiries yet.</p> : (
            <ul className="mt-4 divide-y divide-ink-100">
              {recentInq.map((i) => (
                <li key={i.id}><Link href={`/admin/inquiries/${i.id}`} className="flex items-center gap-3 py-3 hover:bg-ink-50">
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{i.company || i.name} <span className="font-normal text-ink-500">· {i.productName || i.subject || "General"}</span></p><p className="text-xs text-ink-400">{i.reference} · {formatDate(i.createdAt)}</p></div>
                  <StatusBadge status={i.status} />
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-bold">Recent activity</h2>
          {activity.length === 0 ? <p className="py-10 text-center text-sm text-ink-500">No activity yet.</p> : (
            <ul className="mt-4 space-y-3">
              {activity.map((a) => (
                <li key={a.id} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" /><div><p>{a.summary}</p><p className="text-xs text-ink-400">{a.admin?.name || "System"} · {a.createdAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p></div></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
