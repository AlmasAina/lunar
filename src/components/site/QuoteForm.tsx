"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send, AlertCircle } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { COUNTRIES } from "@/lib/countries";
import type { CustomizationOption, CustomizationValues } from "@/lib/types";
import { CustomizationFields } from "./CustomizationFields";
import { ArtworkUpload, type ArtworkItem } from "./ArtworkUpload";
import { formatNumber } from "@/lib/utils";

export type QuoteProduct = {
  id: string; name: string; slug: string; moq: number | null; unit: string; customizationEnabled: boolean;
  customizationOptions: CustomizationOption[]; image: string | null;
};

type Props = {
  product?: QuoteProduct | null;
  productChoices?: QuoteProduct[];
  initialQuantity?: number;
  compact?: boolean;
  onQuantityChange?: (q: string) => void;
  onCustomizationChange?: (summary: string) => void;
};

export function summarizeCustomization(options: CustomizationOption[], values: CustomizationValues, requirements = "") {
  const parts = options
    .filter((o) => values[o.id] && (!Array.isArray(values[o.id]) || (values[o.id] as string[]).length))
    .map((o) => `${o.label}: ${Array.isArray(values[o.id]) ? (values[o.id] as string[]).join(", ") : values[o.id]}`);
  if (requirements.trim()) parts.push(requirements.trim());
  return parts.join("; ");
}

export function QuoteForm({ product: fixedProduct, productChoices = [], initialQuantity, compact, onQuantityChange, onCustomizationChange }: Props) {
  const [productId, setProductId] = useState(fixedProduct?.id || "");
  const product = fixedProduct || productChoices.find((p) => p.id === productId) || null;
  const [form, setForm] = useState({
    name: "", company: "", email: "", phone: "", country: "", productName: "",
    quantity: initialQuantity ? String(initialQuantity) : product?.moq ? String(product.moq) : "",
    requirements: "", message: "", website: "",
  });
  const [custom, setCustom] = useState<CustomizationValues>({});
  const [artwork, setArtwork] = useState<ArtworkItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState("");
  const [reference, setReference] = useState("");

  const options = useMemo(() => (product?.customizationEnabled ? product.customizationOptions : []), [product]);
  const allowsArtwork = !product || (product.customizationEnabled && (options.some((o) => o.type === "file") || options.length > 0));

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k === "quantity") onQuantityChange?.(v);
    if (k === "requirements") onCustomizationChange?.(summarizeCustomization(options, custom, v));
  };
  const setCustomValues = (v: CustomizationValues) => { setCustom(v); onCustomizationChange?.(summarizeCustomization(options, v, form.requirements)); };

  function clientValidate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (form.company.trim().length < 2) e.company = "Please enter your company name";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Enter a valid business email";
    if (!form.country) e.country = "Please select your country";
    const q = Number(form.quantity);
    if (!form.quantity || !Number.isInteger(q) || q < 1) e.quantity = "Enter the required quantity";
    else if (product?.moq && q < product.moq) e.quantity = `Minimum order quantity is ${formatNumber(product.moq)} ${product.unit}`;
    if (!product && !form.productName.trim()) e.productName = "Tell us which product you need";
    for (const o of options) {
      const v = custom[o.id];
      if (o.required && o.type !== "file" && (!v || (Array.isArray(v) && !v.length))) e[`customization.${o.id}`] = `${o.label} is required`;
    }
    if (artwork.some((a) => !a.ticket && !a.error)) e.artwork = "Please wait for uploads to finish";
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setFormError("");
    const e = clientValidate();
    setErrors(e);
    if (Object.keys(e).length) { setFormError("Please correct the highlighted fields."); return; }
    setStatus("sending");
    try {
      const res = await api<{ reference: string }>("/api/inquiries/quote", {
        body: {
          inquiry: {
            ...form,
            productId: product?.id || null,
            productName: product?.name || form.productName,
            quantity: Number(form.quantity),
            customization: custom,
            sourceUrl: typeof window !== "undefined" ? window.location.pathname : null,
          },
          artworkTickets: artwork.filter((a) => a.ticket).map((a) => a.ticket),
        },
      });
      setReference(res.reference);
      setStatus("done");
    } catch (err) {
      const ae = err as ApiError;
      setErrors(ae.fields || {});
      setFormError(errorMessage(err));
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-white p-8 text-center" role="status" data-testid="quote-success">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
        <h3 className="mt-4 text-2xl font-bold">Thank you — your quotation request has been received</h3>
        <p className="mt-2 text-ink-600">Our sales team will review your requirements and respond to <strong>{form.email}</strong>, typically within one business day.</p>
        <div className="mx-auto mt-6 inline-flex flex-col rounded-xl bg-ink-950 px-6 py-4 text-white">
          <span className="text-xs uppercase tracking-widest text-ink-400">Your reference number</span>
          <span className="mt-1 font-mono text-2xl font-bold text-brand-400" data-testid="quote-reference">{reference}</span>
        </div>
        <p className="mt-4 text-xs text-ink-500">Please quote this reference in any follow-up communication.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/products" className="btn-outline">Continue browsing</Link></div>
      </div>
    );
  }

  const err = (k: string) => errors[k] && <p className="field-error" role="alert">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate className="space-y-8" data-testid="quote-form">
      <input type="text" name="website" value={form.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <fieldset className="space-y-5">
        <legend className="mb-4 text-lg font-bold">1. Product & quantity</legend>
        {!fixedProduct && (
          <div>
            <label className="label" htmlFor="q-product">Product</label>
            <select id="q-product" className="input" value={productId} onChange={(e) => { setProductId(e.target.value); setCustom({}); }}>
              <option value="">Other / not listed — describe below</option>
              {productChoices.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {!product && (
              <div className="mt-3">
                <label className="label" htmlFor="q-productName">Product name or description *</label>
                <input id="q-productName" className="input" value={form.productName} onChange={(e) => set("productName", e.target.value)} placeholder="e.g. Custom embroidered polo shirts" />
                {err("productName")}
              </div>
            )}
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="q-qty">Required quantity *</label>
            <div className="relative">
              <input id="q-qty" type="number" inputMode="numeric" min={product?.moq || 1} className="input pr-14" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-400">{product?.unit || "units"}</span>
            </div>
            {product?.moq ? <p className="mt-1 text-xs text-ink-500">Minimum order quantity: {formatNumber(product.moq)} {product.unit}</p> : null}
            {err("quantity")}
          </div>
        </div>
      </fieldset>

      {(options.length > 0 || allowsArtwork) && (
        <fieldset className="space-y-5">
          <legend className="mb-4 text-lg font-bold">2. Customization</legend>
          {options.length > 0 && <CustomizationFields options={options} values={custom} onChange={setCustomValues} errors={errors} />}
          {allowsArtwork && (
            <div>
              <span className="label">Logo / artwork</span>
              <ArtworkUpload items={artwork} onChange={setArtwork} productImage={product?.image} />
              {err("artwork")}
            </div>
          )}
          <div>
            <label className="label" htmlFor="q-req">Customization & special manufacturing requirements</label>
            <textarea id="q-req" rows={compact ? 3 : 4} className="input" value={form.requirements} onChange={(e) => set("requirements", e.target.value)} placeholder="Logo text, size breakdown, packaging, compliance standards, delivery location…" maxLength={5000} />
          </div>
        </fieldset>
      )}

      <fieldset className="space-y-5">
        <legend className="mb-4 text-lg font-bold">3. Your details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="q-name">Full name *</label><input id="q-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} />{err("name")}</div>
          <div><label className="label" htmlFor="q-company">Company name *</label><input id="q-company" className="input" autoComplete="organization" value={form.company} onChange={(e) => set("company", e.target.value)} />{err("company")}</div>
          <div><label className="label" htmlFor="q-email">Business email *</label><input id="q-email" type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />{err("email")}</div>
          <div><label className="label" htmlFor="q-phone">Phone number</label><input id="q-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 555 000 0000" />{err("phone")}</div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="q-country">Country *</label>
            <select id="q-country" className="input" value={form.country} onChange={(e) => set("country", e.target.value)} autoComplete="country-name">
              <option value="">Select country</option>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            {err("country")}
          </div>
          <div className="sm:col-span-2"><label className="label" htmlFor="q-msg">Additional message</label><textarea id="q-msg" rows={3} className="input" value={form.message} onChange={(e) => set("message", e.target.value)} maxLength={5000} /></div>
        </div>
      </fieldset>

      {formError && <p className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert"><AlertCircle className="h-4 w-4" />{formError}</p>}
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <button type="submit" className="btn-primary w-full px-8 py-3.5 text-base sm:w-auto" disabled={status === "sending"}>
          {status === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {status === "sending" ? "Submitting…" : "Submit Quotation Request"}
        </button>
        <p className="text-xs text-ink-500">No prices are shown online — we&apos;ll send a tailored quotation.</p>
      </div>
    </form>
  );
}
