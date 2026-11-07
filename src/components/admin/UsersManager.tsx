"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { api, errorMessage, type ApiError } from "@/lib/client-api";
import { useToast } from "./Toast";
import { DeleteButton } from "./RowActions";

type U = { id: string; name: string; email: string; role: string; active: boolean; lastLoginAt: string | null };

export function UsersManager({ users, selfId }: { users: U[]; selfId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState({ name: "", email: "", role: "EDITOR", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErrors({});
    try { await api("/api/admin/users", { body: f }); setF({ name: "", email: "", role: "EDITOR", password: "" }); toast("success", "Admin user added"); router.refresh(); }
    catch (err) { setErrors((err as ApiError).fields || {}); toast("error", errorMessage(err)); }
    setBusy(false);
  }
  async function patch(id: string, body: object) { try { await api(`/api/admin/users/${id}`, { method: "PATCH", body }); router.refresh(); } catch (e) { toast("error", errorMessage(e)); } }
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="card divide-y divide-ink-100">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1"><p className="font-semibold">{u.name}{u.id === selfId && <span className="ml-2 text-xs text-ink-400">(you)</span>}</p><p className="text-xs text-ink-500">{u.email} · last login {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "never"}</p></div>
            <select disabled={u.id === selfId} value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })} className="input w-auto py-1.5 text-xs" aria-label="Role"><option value="EDITOR">Editor</option><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super admin</option></select>
            <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" disabled={u.id === selfId} checked={u.active} onChange={(e) => patch(u.id, { active: e.target.checked })} className="accent-brand-500" />Active</label>
            {u.id !== selfId && <DeleteButton url={`/api/admin/users/${u.id}`} confirmText={`Remove ${u.email}?`} label="" />}
          </div>
        ))}
      </div>
      <form onSubmit={add} className="card space-y-3 p-5">
        <h2 className="font-bold">Add admin user</h2>
        <div><label className="label" htmlFor="un">Name</label><input id="un" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{errors.name && <p className="field-error">{errors.name}</p>}</div>
        <div><label className="label" htmlFor="ue">Email</label><input id="ue" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />{errors.email && <p className="field-error">{errors.email}</p>}</div>
        <div><label className="label" htmlFor="ur">Role</label><select id="ur" className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="EDITOR">Editor — products, blogs, content, inquiries</option><option value="ADMIN">Admin — + SEO, WhatsApp, chatbot, deletions</option><option value="SUPER_ADMIN">Super admin — + user management</option></select></div>
        <div><label className="label" htmlFor="up">Temporary password</label><input id="up" type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" />{errors.password && <p className="field-error">{errors.password}</p>}<p className="mt-1 text-xs text-ink-500">Min. 10 characters with a letter and a number.</p></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Add user</button>
      </form>
    </div>
  );
}
