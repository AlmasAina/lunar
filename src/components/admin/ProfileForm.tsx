"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { useToast } from "./Toast";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ name, email, currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (f.newPassword && f.newPassword !== f.confirm) { setErrors({ confirm: "Passwords do not match" }); return; }
    setBusy(true); setErrors({});
    try { await api("/api/admin/profile", { method: "PUT", body: { name: f.name, email: f.email, currentPassword: f.currentPassword, newPassword: f.newPassword } }); toast("success", "Profile updated"); setF({ ...f, currentPassword: "", newPassword: "", confirm: "" }); router.refresh(); }
    catch (err) { setErrors((err as ApiError).fields || {}); toast("error", errorMessage(err)); }
    setBusy(false);
  }
  const e = (k: string) => errors[k] && <p className="field-error">{errors[k]}</p>;
  return (
    <form onSubmit={save} className="card max-w-2xl space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="pn">Name</label><input id="pn" className="input" value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value })} />{e("name")}</div>
        <div><label className="label" htmlFor="pe">Email</label><input id="pe" type="email" className="input" value={f.email} onChange={(ev) => setF({ ...f, email: ev.target.value })} />{e("email")}</div>
      </div>
      <hr className="border-ink-100" />
      <p className="text-sm font-semibold">Change password</p>
      <div><label className="label" htmlFor="pc">Current password (required to change email or password)</label><input id="pc" type="password" className="input" autoComplete="current-password" value={f.currentPassword} onChange={(ev) => setF({ ...f, currentPassword: ev.target.value })} />{e("currentPassword")}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="pnw">New password</label><input id="pnw" type="password" className="input" autoComplete="new-password" value={f.newPassword} onChange={(ev) => setF({ ...f, newPassword: ev.target.value })} />{e("newPassword")}</div>
        <div><label className="label" htmlFor="pcf">Confirm new password</label><input id="pcf" type="password" className="input" autoComplete="new-password" value={f.confirm} onChange={(ev) => setF({ ...f, confirm: ev.target.value })} />{e("confirm")}</div>
      </div>
      <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save profile</button>
    </form>
  );
}
