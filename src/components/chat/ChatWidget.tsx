"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageSquare, X, Send, RotateCcw, Loader2, FileText, ArrowRight, Sparkles, Paperclip, CheckCircle2 } from "lucide-react";
import { api, errorMessage, uploadFile } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { COUNTRIES } from "@/lib/countries";
import { LogoMark } from "@/components/ui/Logo";
import { WhatsAppIcon, openWhatsApp } from "@/components/site/WhatsAppButton";

type Card = { name: string; slug: string; url: string; shortDescription: string; image: string | null; imageAlt: string; category: string | null; quantity: string | null; moq: string | null; customizable: boolean; customizationSummary: string | null };
type BotPayload = { reply: string; products: Card[]; links: { label: string; href: string }[]; actions: ("quote" | "whatsapp" | "contact")[]; quotePrefill?: { productSlug?: string; productName?: string; productId?: string; quantity?: number }; answered: boolean };
type Msg = { id: string; role: "user" | "assistant"; content: string; payload?: Omit<BotPayload, "reply">; kind?: "error" | "quote-step" | "quote-summary" | "quote-done" };

type QuoteDraft = { productId?: string; productName: string; quantity: string; details: string; artworkTicket?: string; artworkName?: string; name: string; company: string; email: string; phone: string; country: string };
type Step = "product" | "quantity" | "details" | "logo" | "name" | "company" | "email" | "phone" | "country" | "confirm";

const STEP_PROMPTS: Record<Exclude<Step, "confirm">, string> = {
  product: "Which product or design do you need?",
  quantity: "How many units do you need?",
  details: "Please describe your customization: sizes and colours required, and whether you need logo printing or embroidery (and placement).",
  logo: "Would you like to upload your company logo? You can attach a file below or type \"skip\".",
  name: "What is your full name?",
  company: "What is your company name?",
  email: "What is your business email?",
  phone: "Your phone number? (type \"skip\" if you prefer email only)",
  country: "Which country should we deliver to?",
};
const ORDER: Step[] = ["product", "quantity", "details", "logo", "name", "company", "email", "phone", "country", "confirm"];

const STORE_KEY = "jl-chat-v1";
const uid = () => Math.random().toString(36).slice(2, 10);

function renderText(text: string) {
  // supports [label](/path) and bare /products/... or /blogs/... paths
  const parts: React.ReactNode[] = [];
  const re = /\[([^\]]{1,120})\]\((\/[a-z0-9\-/?=&]*)\)|(\/(?:products|blogs)\/[a-z0-9-]+)/gi;
  let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const href = m[2] || m[3];
    parts.push(<Link key={i++} href={href} className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-brand-700">{m[1] || href}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function ChatWidget({ welcome, suggestions, whatsappNumber, whatsappEnabled }: { welcome: string; suggestions: string[]; whatsappNumber: string; whatsappEnabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [quote, setQuote] = useState<{ step: Step; draft: QuoteDraft } | null>(null);
  const [uploading, setUploading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canWhatsApp = whatsappEnabled && !!whatsappNumber;

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null");
      if (saved?.sessionId) { setSessionId(saved.sessionId); setMessages(saved.messages || []); return; }
    } catch {}
    setSessionId(`s-${uid()}-${uid()}`);
  }, []);
  useEffect(() => {
    if (!sessionId) return;
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify({ sessionId, messages: messages.slice(-40) })); } catch {}
  }, [messages, sessionId]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages, busy, open]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 200); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("jl-open-chat", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("jl-open-chat", onOpen); };
  }, []);

  const push = (m: Omit<Msg, "id">) => setMessages((prev) => [...prev, { ...m, id: uid() }]);

  async function ask(text: string) {
    const content = text.trim().slice(0, 1000);
    if (!content || busy) return;
    if (quote) return quoteAnswer(content);
    const userMsg: Msg = { id: uid(), role: "user", content };
    const history = [...messages.filter((m) => !m.kind), userMsg].slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setBusy(true);
    try {
      const res = await api<BotPayload>("/api/chat", { body: { sessionId, messages: history } });
      const { reply, ...payload } = res;
      push({ role: "assistant", content: reply, payload });
    } catch (e) {
      push({ role: "assistant", content: errorMessage(e) || "Sorry, I couldn't reach the assistant. Please try again.", kind: "error", payload: { products: [], links: [{ label: "Contact us", href: "/contact" }], actions: ["whatsapp"], answered: false } });
    } finally {
      setBusy(false);
    }
  }

  // ---------- guided quotation flow (nothing is submitted without explicit confirmation) ----------
  function startQuote(prefill?: BotPayload["quotePrefill"]) {
    const draft: QuoteDraft = { productId: prefill?.productId, productName: prefill?.productName || "", quantity: prefill?.quantity ? String(prefill.quantity) : "", details: "", name: "", company: "", email: "", phone: "", country: "" };
    let step: Step = "product";
    if (draft.productName) step = draft.quantity ? "details" : "quantity";
    setQuote({ step, draft });
    const intro = draft.productName ? `Great — let's prepare a quotation request for ${draft.productName}${draft.quantity ? ` (${draft.quantity} units)` : ""}. You can type "cancel" at any time.` : "Great — let's prepare your quotation request. You can type \"cancel\" at any time.";
    push({ role: "assistant", content: `${intro}\n\n${STEP_PROMPTS[step as Exclude<Step, "confirm">]}`, kind: "quote-step" });
  }

  function nextStep(step: Step): Step { return ORDER[ORDER.indexOf(step) + 1]; }

  function quoteAnswer(text: string) {
    if (!quote) return;
    push({ role: "user", content: text });
    setInput("");
    if (/^(cancel|stop|exit)$/i.test(text)) { setQuote(null); push({ role: "assistant", content: "No problem — the quotation request was cancelled and nothing was sent.", kind: "quote-step" }); return; }
    const d = { ...quote.draft };
    const skip = /^(skip|no|none|-)$/i.test(text);
    let error = "";
    switch (quote.step) {
      case "product": d.productName = text.slice(0, 200); d.productId = undefined; break;
      case "quantity": { const n = Number(text.replace(/[^\d]/g, "")); if (!n || n < 1) error = "Please enter a quantity as a number, e.g. 500."; else d.quantity = String(n); break; }
      case "details": d.details = text.slice(0, 3000); break;
      case "logo": if (!skip) error = "Use the paperclip button to attach your logo, or type \"skip\"."; break;
      case "name": if (text.length < 2) error = "Please enter your name."; else d.name = text.slice(0, 120); break;
      case "company": if (text.length < 2) error = "Please enter your company name."; else d.company = text.slice(0, 160); break;
      case "email": if (!/^\S+@\S+\.\S+$/.test(text)) error = "That email doesn't look right — please check it."; else d.email = text.toLowerCase(); break;
      case "phone": if (!skip && !/^[+()\d\s.-]{6,32}$/.test(text)) error = "Please enter a valid phone number or type \"skip\"."; else d.phone = skip ? "" : text; break;
      case "country": d.country = COUNTRIES.find((c) => c.toLowerCase() === text.toLowerCase()) || text.slice(0, 80); break;
    }
    if (error) { push({ role: "assistant", content: error, kind: "quote-step" }); return; }
    const step = nextStep(quote.step);
    setQuote({ step, draft: d });
    if (step === "confirm") push({ role: "assistant", content: "Please review your quotation request. Nothing has been sent yet.", kind: "quote-summary" });
    else push({ role: "assistant", content: STEP_PROMPTS[step as Exclude<Step, "confirm">], kind: "quote-step" });
  }

  async function attachLogo(file: File) {
    if (!quote) return;
    setUploading(true);
    try {
      const ticket = await uploadFile(file, "artwork");
      const d = { ...quote.draft, artworkTicket: ticket, artworkName: file.name };
      push({ role: "user", content: `📎 ${file.name}` });
      setQuote({ step: "name", draft: d });
      push({ role: "assistant", content: `Logo received. ${STEP_PROMPTS.name}`, kind: "quote-step" });
    } catch (e) {
      push({ role: "assistant", content: `Upload failed: ${errorMessage(e)}. Try another file or type "skip".`, kind: "quote-step" });
    } finally { setUploading(false); }
  }

  async function submitQuote() {
    if (!quote) return;
    const d = quote.draft;
    setBusy(true);
    try {
      const res = await api<{ reference: string }>("/api/inquiries/quote", {
        body: {
          source: "chatbot",
          inquiry: {
            name: d.name, company: d.company, email: d.email, phone: d.phone, country: d.country,
            productId: d.productId || null, productName: d.productName, quantity: Number(d.quantity),
            requirements: d.details, message: "Submitted via website AI assistant", sourceUrl: window.location.pathname,
          },
          artworkTickets: d.artworkTicket ? [d.artworkTicket] : [],
        },
      });
      setQuote(null);
      push({ role: "assistant", content: res.reference, kind: "quote-done" });
    } catch (e) {
      const ae = e as { fields?: Record<string, string> };
      const field = ae.fields && Object.keys(ae.fields)[0];
      push({ role: "assistant", content: `${errorMessage(e)}${field && ae.fields ? ` — ${ae.fields[field]}` : ""}`, kind: "error" });
      if (field === "quantity") { setQuote({ ...quote, step: "quantity" }); push({ role: "assistant", content: STEP_PROMPTS.quantity, kind: "quote-step" }); }
    } finally { setBusy(false); }
  }

  function clear() {
    setMessages([]); setQuote(null);
    const id = `s-${uid()}-${uid()}`; setSessionId(id);
    try { sessionStorage.removeItem(STORE_KEY); } catch {}
  }

  const waText = "Hello Janlunar Industries, I was chatting with your website assistant and would like to speak with someone directly.";

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={open}
        data-testid="chat-launcher"
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_10px_30px_-8px_rgba(242,107,29,.8)] ring-4 ring-ink-950 transition hover:scale-105 hover:bg-brand-600"
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
        {!open && <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />}
      </button>

      {open && (
        <div role="dialog" aria-label="Janlunar assistant" data-testid="chat-panel"
          className="fixed inset-x-2 bottom-2 top-16 z-[60] flex flex-col overflow-hidden rounded-2xl border border-ink-800 bg-white shadow-2xl animate-scale-in sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[640px] sm:max-h-[calc(100vh-8rem)] sm:w-[400px]">
          <div className="relative flex items-center gap-3 bg-ink-950 px-4 py-3.5 text-white">
            <div className="grid-bg absolute inset-0 opacity-60" />
            <LogoMark className="relative h-10 w-10" />
            <div className="relative flex-1">
              <p className="font-display font-bold">Janlunar Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-ink-300"><span className="h-2 w-2 rounded-full bg-green-500" />Products · Customization · Quotes</p>
            </div>
            <button onClick={clear} className="relative rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white" aria-label="Clear conversation" title="Clear conversation"><RotateCcw className="h-4 w-4" /></button>
            <button onClick={() => setOpen(false)} className="relative rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white" aria-label="Close chat"><X className="h-5 w-5" /></button>
          </div>
          <div className="hazard h-1 w-full" />

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-ink-50 px-4 py-4" aria-live="polite">
            <Bubble role="assistant">{welcome}</Bubble>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pl-9">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => (/request a quote/i.test(s) ? startQuote() : ask(s))} className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white">{s}</button>
                ))}
              </div>
            )}
            {messages.map((m) =>
              m.kind === "quote-summary" && quote ? (
                <QuoteSummary key={m.id} draft={quote.draft} busy={busy} onConfirm={submitQuote} onCancel={() => { setQuote(null); push({ role: "assistant", content: "Okay — the request was cancelled and nothing was sent.", kind: "quote-step" }); }} />
              ) : m.kind === "quote-done" ? (
                <div key={m.id} className="ml-9 rounded-xl border border-green-200 bg-green-50 p-4 text-sm" data-testid="chat-quote-done">
                  <p className="flex items-center gap-2 font-bold text-green-800"><CheckCircle2 className="h-5 w-5" />Quotation request submitted</p>
                  <p className="mt-1 text-green-900">Reference: <span className="font-mono font-bold">{m.content}</span></p>
                  <p className="mt-1 text-xs text-green-800">Our team will contact you by email shortly.</p>
                </div>
              ) : (
                <div key={m.id}>
                  <Bubble role={m.role} error={m.kind === "error"}>{m.role === "assistant" ? renderText(m.content) : m.content}</Bubble>
                  {m.payload && (
                    <div className="mt-2 space-y-2 pl-9">
                      {m.payload.products.map((p) => <ProductMini key={p.slug} p={p} />)}
                      {m.payload.links.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.payload.links.map((l) => <Link key={l.href + l.label} href={l.href} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-700 shadow-sm ring-1 ring-ink-100 hover:text-brand-600">{l.label}<ArrowRight className="h-3 w-3" /></Link>)}
                        </div>
                      )}
                      {(m.payload.actions.includes("quote") || (m.payload.actions.includes("whatsapp") && canWhatsApp)) && (
                        <div className="flex flex-wrap gap-2">
                          {m.payload.actions.includes("quote") && !quote && <button onClick={() => startQuote(m.payload?.quotePrefill)} className="btn-primary btn-sm" data-testid="chat-start-quote"><FileText className="h-3.5 w-3.5" />Request a Quote</button>}
                          {m.payload.actions.includes("whatsapp") && canWhatsApp && <button onClick={() => openWhatsApp(whatsappNumber, waText)} className="btn btn-sm bg-[#25D366] text-white hover:bg-[#1ebe5b]" data-testid="chat-whatsapp"><WhatsAppIcon className="h-4 w-4" />Chat with the Owner on WhatsApp</button>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ),
            )}
            {busy && (
              <div className="flex items-end gap-2" aria-label="Assistant is typing">
                <LogoMark className="h-7 w-7" />
                <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
                  {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-blink rounded-full bg-brand-500" style={{ animationDelay: `${i * 0.2}s` }} />)}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="border-t border-ink-100 bg-white p-3">
            {quote && quote.step !== "confirm" && (
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-600"><Sparkles className="h-3 w-3" />Quotation request · step {ORDER.indexOf(quote.step) + 1} of {ORDER.length - 1}</p>
            )}
            <div className="flex items-end gap-2">
              {quote?.step === "logo" && (
                <label className={cn("flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-ink-200 text-ink-600 hover:border-brand-500 hover:text-brand-600", uploading && "pointer-events-none opacity-50")} aria-label="Attach logo">
                  {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Paperclip className="h-5 w-5" />}
                  <input type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps" className="sr-only" onChange={(e) => e.target.files?.[0] && attachLogo(e.target.files[0])} />
                </label>
              )}
              <textarea
                ref={inputRef} value={input} rows={1} maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
                placeholder={quote ? "Type your answer…" : "Ask about products, customization, MOQ…"}
                aria-label="Message" data-testid="chat-input"
                className="max-h-28 min-h-[44px] flex-1 resize-none rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                disabled={quote?.step === "confirm"}
              />
              <button type="submit" disabled={!input.trim() || busy} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40" aria-label="Send message">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-ink-400">AI assistant using our published catalog. Prices are provided only via quotation.</p>
          </form>
        </div>
      )}
    </>
  );
}

function Bubble({ role, children, error }: { role: "user" | "assistant"; children: React.ReactNode; error?: boolean }) {
  if (role === "user") return <div className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-ink-900 px-4 py-2.5 text-sm text-white">{children}</div></div>;
  return (
    <div className="flex items-end gap-2">
      <LogoMark className="h-7 w-7 shrink-0" />
      <div className={cn("max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm shadow-sm", error ? "bg-red-50 text-red-800" : "bg-white text-ink-800")} data-testid="chat-bot-message">{children}</div>
    </div>
  );
}

function ProductMini({ p }: { p: Card }) {
  return (
    <Link href={p.url} className="flex gap-3 rounded-xl border border-ink-100 bg-white p-2.5 transition hover:border-brand-300 hover:shadow-sm" data-testid="chat-product-card">
      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-ink-900">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt={p.imageAlt} className="h-full w-full object-cover" loading="lazy" />
        ) : <LogoMark className="m-auto mt-3 h-10 w-10 opacity-60" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-ink-900">{p.name}</span>
        <span className="line-clamp-2 text-xs text-ink-500">{p.shortDescription}</span>
        <span className="mt-1 flex flex-wrap gap-1 text-[10px] font-semibold">
          {p.quantity && <span className="rounded bg-ink-50 px-1.5 py-0.5 text-ink-600">{p.quantity}</span>}
          {p.moq && <span className="rounded bg-ink-50 px-1.5 py-0.5 text-ink-600">{p.moq}</span>}
          {p.customizable && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">Customizable</span>}
        </span>
      </span>
    </Link>
  );
}

function QuoteSummary({ draft, busy, onConfirm, onCancel }: { draft: QuoteDraft; busy: boolean; onConfirm: () => void; onCancel: () => void }) {
  const rows: [string, string][] = [
    ["Product", draft.productName], ["Quantity", draft.quantity], ["Customization", draft.details || "—"], ["Logo", draft.artworkName || "Not attached"],
    ["Name", draft.name], ["Company", draft.company], ["Email", draft.email], ["Phone", draft.phone || "—"], ["Country", draft.country],
  ];
  return (
    <div className="ml-9 overflow-hidden rounded-xl border border-ink-200 bg-white text-sm shadow-sm" data-testid="chat-quote-summary">
      <p className="bg-ink-950 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-400">Review your request</p>
      <dl className="divide-y divide-ink-100">
        {rows.map(([k, v]) => <div key={k} className="grid grid-cols-3 gap-2 px-4 py-2"><dt className="text-xs text-ink-500">{k}</dt><dd className="col-span-2 break-words text-xs font-medium">{v}</dd></div>)}
      </dl>
      <div className="flex gap-2 border-t border-ink-100 p-3">
        <button onClick={onConfirm} disabled={busy} className="btn-primary btn-sm flex-1" data-testid="chat-confirm-quote">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}Confirm & Submit</button>
        <button onClick={onCancel} disabled={busy} className="btn-outline btn-sm">Cancel</button>
      </div>
    </div>
  );
}
