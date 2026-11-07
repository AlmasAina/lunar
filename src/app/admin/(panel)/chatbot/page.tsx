import { prisma } from "@/lib/db";
import { getSetting } from "@/server/services/settings";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsEditor } from "@/components/admin/SchemaForm";
import { SimpleCrud } from "@/components/admin/SimpleCrud";
import { CHATBOT_FIELDS } from "@/components/admin/schemas";

export default async function ChatbotAdmin() {
  await requireAdminPage("ADMIN");
  const since = new Date(Date.now() - 30 * 864e5);
  const [cfg, faqs, total, unansweredCount, byIntent, unanswered, recent, chatQuotes, providerRows, avgLatency] = await Promise.all([
    getSetting("chatbot"),
    prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.chatLog.count({ where: { createdAt: { gte: since } } }),
    prisma.chatLog.count({ where: { createdAt: { gte: since }, answered: false } }),
    prisma.chatLog.groupBy({ by: ["intent"], where: { createdAt: { gte: since } }, _count: true, orderBy: { _count: { intent: "desc" } } }),
    prisma.chatLog.findMany({ where: { answered: false }, orderBy: { createdAt: "desc" }, take: 15, select: { id: true, question: true, createdAt: true } }),
    prisma.chatLog.groupBy({ by: ["question"], where: { createdAt: { gte: since } }, _count: true, orderBy: { _count: { question: "desc" } }, take: 10 }),
    prisma.inquiry.count({ where: { type: "CHATBOT", createdAt: { gte: since } } }),
    prisma.chatLog.groupBy({ by: ["provider"], where: { createdAt: { gte: since } }, _count: true }),
    prisma.chatLog.aggregate({ where: { createdAt: { gte: since } }, _avg: { latencyMs: true } }),
  ]);
  const rate = total ? Math.round(((total - unansweredCount) / total) * 100) : 0;
  const stats = [
    ["Conversations (30d)", total], ["Answer rate", `${rate}%`], ["Unanswered", unansweredCount], ["Quotes via chatbot", chatQuotes], ["Avg. response", `${Math.round(avgLatency._avg.latencyMs || 0)} ms`],
  ];
  return (
    <>
      <PageHeader title="AI chatbot" description={`Answers only from published website content. Server AI provider: ${process.env.AI_PROVIDER || "none"}${process.env.AI_PROVIDER === "bedrock" ? ` (${process.env.BEDROCK_MODEL_ID})` : ""}.`} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(([l, v]) => <div key={l as string} className="card p-5"><p className="text-2xl font-black">{v}</p><p className="text-xs text-ink-500">{l}</p></div>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <SettingsEditor settingKey="chatbot" title="Chatbot behaviour" rootFields={CHATBOT_FIELDS} initial={cfg} inlineSave />
        </div>
        <div className="space-y-6">
          <SimpleCrud title="FAQs (knowledge source)" endpoint="/api/admin/faqs" emptyValue={{ question: "", answer: "", sortOrder: 0, published: true }}
            fields={[{ key: "question", label: "Question" }, { key: "answer", label: "Answer", type: "textarea" }, { key: "sortOrder", label: "Order", type: "number" }, { key: "published", label: "Published", type: "checkbox" }]}
            items={faqs.map((f) => ({ ...f, _title: f.question, _subtitle: `${f.published ? "" : "[hidden] "}${f.answer}` }))} />
          <div className="card p-5">
            <h2 className="font-bold">Questions the chatbot could not answer</h2>
            <p className="mt-1 text-xs text-ink-500">Add FAQs or product details to cover these.</p>
            <ul className="mt-3 divide-y divide-ink-100 text-sm">{unanswered.length === 0 ? <li className="py-4 text-ink-500">None — great!</li> : unanswered.map((u) => <li key={u.id} className="py-2"><p>{u.question}</p><p className="text-xs text-ink-400">{u.createdAt.toLocaleString()}</p></li>)}</ul>
          </div>
          <div className="card p-5">
            <h2 className="font-bold">Most frequent questions (30d)</h2>
            <ul className="mt-3 space-y-1.5 text-sm">{recent.length === 0 ? <li className="text-ink-500">No conversations yet.</li> : recent.map((r) => <li key={r.question} className="flex justify-between gap-3"><span className="truncate">{r.question}</span><span className="font-semibold">{r._count}</span></li>)}</ul>
            <h3 className="mt-5 text-sm font-bold">Topics</h3>
            <div className="mt-2 flex flex-wrap gap-2">{byIntent.map((b) => <span key={b.intent} className="chip">{b.intent}: {b._count}</span>)}</div>
            <h3 className="mt-5 text-sm font-bold">Answer source</h3>
            <div className="mt-2 flex flex-wrap gap-2">{providerRows.map((b) => <span key={b.provider} className="chip bg-ink-100 text-ink-700">{b.provider}: {b._count}</span>)}</div>
          </div>
        </div>
      </div>
    </>
  );
}
