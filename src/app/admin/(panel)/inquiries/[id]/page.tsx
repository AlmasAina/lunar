import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Mail, Phone, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { InquiryControls } from "@/components/admin/InquiryControls";
import { WhatsAppIcon } from "@/components/site/WhatsAppButton";
import { formatNumber } from "@/lib/utils";

const PREVIEWABLE = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export default async function InquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  const i = await prisma.inquiry.findUnique({ where: { id: (await params).id }, include: { files: true, product: { select: { slug: true, name: true } } } });
  if (!i) notFound();
  const custom = Object.entries((i.customization as Record<string, string | string[]>) || {});
  const rows: [string, React.ReactNode][] = [
    ["Name", i.name], ["Company", i.company], ["Email", <a key="e" href={`mailto:${i.email}?subject=${encodeURIComponent(`Your inquiry ${i.reference}`)}`} className="text-brand-600 hover:underline">{i.email}</a>],
    ["Phone", i.phone], ["Country", i.country],
    ["Product", i.product ? <Link key="p" href={`/products/${i.product.slug}`} target="_blank" className="inline-flex items-center gap-1 text-brand-600 hover:underline">{i.productName}<ExternalLink className="h-3 w-3" /></Link> : i.productName],
    ["Quantity", i.quantity ? formatNumber(i.quantity) : null], ["Subject", i.subject], ["Source page", i.sourceUrl],
  ];
  const phoneDigits = (i.phone || "").replace(/[^\d]/g, "");
  return (
    <>
      <Link href="/admin/inquiries" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" />All inquiries</Link>
      <PageHeader title={`Inquiry ${i.reference}`} description={`${i.type === "CHATBOT" ? "Submitted via AI chatbot" : i.type === "CONTACT" ? "Contact form message" : "Quotation request form"} · ${i.createdAt.toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" })}`} actions={<StatusBadge status={i.status} />} />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="mb-4 font-bold">Customer & request</h2>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">{k}</dt><dd className="mt-0.5 break-words text-sm font-medium">{v}</dd></div>)}</dl>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Quotation ${i.reference} — Janlunar Industries`)}`} className="btn-dark btn-sm"><Mail className="h-4 w-4" />Reply by email</a>
              {i.phone && <a href={`tel:${i.phone}`} className="btn-outline btn-sm"><Phone className="h-4 w-4" />Call</a>}
              {phoneDigits.length >= 8 && <a href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hello ${i.name}, this is Janlunar Industries regarding your inquiry ${i.reference}.`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-[#25D366] text-white"><WhatsAppIcon className="h-4 w-4" />WhatsApp customer</a>}
            </div>
          </section>
          {custom.length > 0 && (
            <section className="card p-6"><h2 className="mb-4 font-bold">Customization selections</h2>
              <dl className="grid gap-3 sm:grid-cols-2">{custom.map(([k, v]) => <div key={k} className="rounded-lg bg-ink-50 p-3"><dt className="text-xs font-semibold text-ink-500">{k}</dt><dd className="mt-0.5 text-sm font-medium">{Array.isArray(v) ? v.join(", ") : v}</dd></div>)}</dl>
            </section>
          )}
          {(i.requirements || i.message) && (
            <section className="card space-y-5 p-6">
              {i.requirements && <div><h2 className="font-bold">Customization & manufacturing requirements</h2><p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">{i.requirements}</p></div>}
              {i.message && <div><h2 className="font-bold">Message</h2><p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">{i.message}</p></div>}
            </section>
          )}
          <section className="card p-6">
            <h2 className="mb-4 font-bold">Uploaded logo / artwork ({i.files.length})</h2>
            {i.files.length === 0 ? <p className="text-sm text-ink-500">No files uploaded.</p> : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {i.files.map((f) => (
                  <li key={f.id} className="overflow-hidden rounded-xl border border-ink-100" data-testid="inquiry-file">
                    {PREVIEWABLE.includes(f.mimeType) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/admin/files/${f.id}?inline=1`} alt={f.originalName} className="h-44 w-full bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:16px_16px] object-contain" />
                    ) : <div className="flex h-44 items-center justify-center bg-ink-50"><FileText className="h-12 w-12 text-ink-300" /></div>}
                    <div className="flex items-center gap-2 p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{f.originalName}</p><p className="text-xs text-ink-400">{f.mimeType} · {(f.size / 1024).toFixed(0)} KB</p></div><a href={`/api/admin/files/${f.id}`} className="btn-outline btn-sm"><Download className="h-4 w-4" />Download</a></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <InquiryControls id={i.id} status={i.status} notes={i.adminNotes || ""} />
      </div>
    </>
  );
}
