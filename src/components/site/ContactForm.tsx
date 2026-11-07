"use client";
import { useState } from "react";
import { CheckCircle2, Loader2, Send, AlertCircle } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { COUNTRIES } from "@/lib/countries";

export function ContactForm() {
  const [f, setF] = useState({ name: "", company: "", email: "", phone: "", country: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v: Record<string, string> = {};
    if (f.name.trim().length < 2) v.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = "Enter a valid email";
    if (f.subject.trim().length < 2) v.subject = "Please enter a subject";
    if (f.message.trim().length < 10) v.message = "Message should be at least 10 characters";
    setErrors(v); setErr("");
    if (Object.keys(v).length) return;
    setState("sending");
    try {
      const r = await api<{ reference: string }>("/api/inquiries/contact", { body: f });
      setRef(r.reference); setState("done");
    } catch (e) {
      setErrors((e as ApiError).fields || {}); setErr(errorMessage(e)); setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center" role="status" data-testid="contact-success">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
        <h3 className="mt-3 text-xl font-bold">Message sent — thank you!</h3>
        <p className="mt-1 text-ink-600">We&apos;ll get back to you shortly. Reference: <span className="font-mono font-bold">{ref}</span></p>
      </div>
    );
  }
  const e = (k: string) => errors[k] && <p className="field-error" role="alert">{errors[k]}</p>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2" data-testid="contact-form">
      <input type="text" name="website" value={f.website} onChange={(ev) => set("website", ev.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div><label className="label" htmlFor="c-name">Name *</label><input id="c-name" className="input" value={f.name} onChange={(ev) => set("name", ev.target.value)} autoComplete="name" />{e("name")}</div>
      <div><label className="label" htmlFor="c-company">Company</label><input id="c-company" className="input" value={f.company} onChange={(ev) => set("company", ev.target.value)} autoComplete="organization" /></div>
      <div><label className="label" htmlFor="c-email">Email *</label><input id="c-email" type="email" className="input" value={f.email} onChange={(ev) => set("email", ev.target.value)} autoComplete="email" />{e("email")}</div>
      <div><label className="label" htmlFor="c-phone">Phone</label><input id="c-phone" type="tel" className="input" value={f.phone} onChange={(ev) => set("phone", ev.target.value)} autoComplete="tel" />{e("phone")}</div>
      <div><label className="label" htmlFor="c-country">Country</label><select id="c-country" className="input" value={f.country} onChange={(ev) => set("country", ev.target.value)}><option value="">Select country</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><label className="label" htmlFor="c-subject">Subject *</label><input id="c-subject" className="input" value={f.subject} onChange={(ev) => set("subject", ev.target.value)} />{e("subject")}</div>
      <div className="sm:col-span-2"><label className="label" htmlFor="c-message">Message *</label><textarea id="c-message" rows={5} className="input" value={f.message} onChange={(ev) => set("message", ev.target.value)} maxLength={5000} />{e("message")}</div>
      {err && <p className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2" role="alert"><AlertCircle className="h-4 w-4" />{err}</p>}
      <div className="sm:col-span-2"><button className="btn-primary px-8" disabled={state === "sending"}>{state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send message</button></div>
    </form>
  );
}
