import Link from "next/link";
import { Search, Paperclip, Bot, Download } from "lucide-react";
import type { Prisma, InquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDate, formatNumber } from "@/lib/utils";

const STATUSES: InquiryStatus[] = ["NEW", "IN_PROGRESS", "CONTACTED", "QUOTED", "CLOSED"];
type SP = Promise<{ q?: string; status?: string; type?: string }>;

export default async function Inquiries({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const where: Prisma.InquiryWhereInput = {};
  if (sp.status === "pending") where.status = { in: ["NEW", "IN_PROGRESS", "CONTACTED"] };
  else if (STATUSES.includes(sp.status as InquiryStatus)) where.status = sp.status as InquiryStatus;
  if (sp.type === "QUOTE") where.type = { in: ["QUOTE", "CHATBOT"] };
  else if (sp.type === "CONTACT") where.type = "CONTACT";
  if (sp.q) where.OR = ["reference", "name", "company", "email", "productName"].map((f) => ({ [f]: { contains: sp.q, mode: "insensitive" } }));
  const [items, counts] = await Promise.all([
    prisma.inquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { files: true } } } }),
    prisma.inquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const tab = (label: string, params: Record<string, string>, active: boolean) => (
    <Link href={`/admin/inquiries?${new URLSearchParams(params)}`} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${active ? "bg-ink-950 text-white" : "text-ink-600 hover:bg-ink-100"}`}>{label}</Link>
  );
  return (
    <>
      <PageHeader title="Inquiries" description="Quotation requests, chatbot quotes and contact messages." actions={<a href={`/api/admin/inquiries/export${sp.status && sp.status !== "pending" ? `?status=${sp.status}` : ""}`} className="btn-outline" data-testid="export-csv"><Download className="h-4 w-4" />Export CSV</a>} />
      <div className="card mb-4 flex flex-wrap items-center gap-1 p-2">
        {tab("All", {}, !sp.status)}
        {STATUSES.map((s) => tab(`${s.replace("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())} (${count(s)})`, { status: s }, sp.status === s))}
      </div>
      <form className="card mb-6 flex flex-wrap gap-3 p-4">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <div className="relative min-w-[200px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" /><input name="q" defaultValue={sp.q} className="input pl-9" placeholder="Search reference, name, company, email, product" /></div>
        <select name="type" defaultValue={sp.type || ""} className="input w-auto"><option value="">All types</option><option value="QUOTE">Quotation requests</option><option value="CONTACT">Contact messages</option></select>
        <button className="btn-dark">Search</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500"><tr><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Product / subject</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Received</th></tr></thead>
          <tbody className="divide-y divide-ink-100">
            {items.length === 0 && <tr><td colSpan={6} className="px-4 py-16 text-center text-ink-500">No inquiries match.</td></tr>}
            {items.map((i) => (
              <tr key={i.id} className="hover:bg-ink-50/60" data-testid="inquiry-row">
                <td className="px-4 py-3"><Link href={`/admin/inquiries/${i.id}`} className="font-mono font-semibold text-brand-700 hover:underline">{i.reference}</Link><p className="flex items-center gap-1 text-xs text-ink-400">{i.type === "CHATBOT" ? <><Bot className="h-3 w-3" />Chatbot</> : i.type === "CONTACT" ? "Contact" : "Quote form"}{i._count.files > 0 && <><Paperclip className="ml-1 h-3 w-3" />{i._count.files}</>}</p></td>
                <td className="px-4 py-3"><p className="font-semibold">{i.name}</p><p className="text-xs text-ink-500">{i.company || i.email}{i.country ? ` · ${i.country}` : ""}</p></td>
                <td className="px-4 py-3 text-ink-700">{i.productName || i.subject || "—"}</td>
                <td className="px-4 py-3">{i.quantity ? formatNumber(i.quantity) : "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                <td className="px-4 py-3 text-xs text-ink-500">{formatDate(i.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
