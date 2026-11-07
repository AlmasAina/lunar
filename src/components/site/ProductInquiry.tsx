"use client";
import { useState } from "react";
import Link from "next/link";
import { Link2, Check, X } from "lucide-react";
import { QuoteForm, type QuoteProduct } from "./QuoteForm";
import { WhatsAppIcon, openWhatsApp } from "./WhatsAppButton";
import { buildProductWhatsAppMessage } from "@/lib/whatsapp";

export function ShareLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(url); } catch {
          const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
        }
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      }}
      className="btn-outline btn-sm" data-testid="copy-link"
    >
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Link2 className="h-4 w-4" />}{copied ? "Link copied" : "Copy product link"}
    </button>
  );
}

export function WhatsAppProductButton({ number, productName, productUrl, quantity, customization, className }: { number: string; productName: string; productUrl: string; quantity?: string; customization?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const begin = () => { setText(buildProductWhatsAppMessage({ productName, productUrl, quantity, customization })); setOpen(true); };
  return (
    <>
      <button type="button" onClick={begin} className={className || "btn w-full bg-[#25D366] text-white hover:bg-[#1ebe5b]"} data-testid="product-whatsapp">
        <WhatsAppIcon className="h-5 w-5" />Chat on WhatsApp
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink-950/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="wa-title" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg animate-scale-in rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h2 id="wa-title" className="flex items-center gap-2 text-xl font-bold"><WhatsAppIcon className="h-6 w-6 text-[#25D366]" />Message the owner</h2>
                <p className="mt-1 text-sm text-ink-500">Edit your message, then send it yourself in WhatsApp.</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-ink-50" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <label htmlFor="wa-text" className="sr-only">WhatsApp message</label>
            <textarea id="wa-text" value={text} onChange={(e) => setText(e.target.value)} rows={7} className="input mt-4" data-testid="whatsapp-message" maxLength={1500} />
            <div className="mt-4 flex gap-2">
              <button onClick={() => { openWhatsApp(number, text); setOpen(false); }} className="btn flex-1 bg-[#25D366] text-white hover:bg-[#1ebe5b]" data-testid="whatsapp-open">Open WhatsApp</button>
              <button onClick={() => setOpen(false)} className="btn-outline">Cancel</button>
            </div>
            <p className="mt-3 text-center text-xs text-ink-400">Opens WhatsApp on mobile or WhatsApp Web on desktop. Nothing is sent automatically.</p>
          </div>
        </div>
      )}
    </>
  );
}

/** Quote form + WhatsApp button that share the quantity and customization the customer enters. */
export function ProductInquiry({ product, productUrl, whatsappNumber, whatsappEnabled }: { product: QuoteProduct; productUrl: string; whatsappNumber: string; whatsappEnabled: boolean }) {
  const [qty, setQty] = useState(product.moq ? String(product.moq) : "");
  const [custom, setCustom] = useState("");
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <QuoteForm product={product} onQuantityChange={setQty} onCustomizationChange={setCustom} />
      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl bg-ink-950 p-6 text-white">
          <p className="font-display text-lg font-bold">Prefer to talk directly?</p>
          <p className="mt-1 text-sm text-ink-300">Chat with the owner on WhatsApp. Your product, quantity and customization notes are added to the message automatically.</p>
          {whatsappEnabled && whatsappNumber ? (
            <div className="mt-5"><WhatsAppProductButton number={whatsappNumber} productName={product.name} productUrl={productUrl} quantity={qty} customization={custom} /></div>
          ) : (
            <Link href="/contact" className="btn-primary mt-5 w-full">Contact our team</Link>
          )}
        </div>
      </aside>
    </div>
  );
}
