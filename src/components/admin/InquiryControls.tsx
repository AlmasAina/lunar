"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api, errorMessage } from "@/lib/client-api";
import { useToast } from "./Toast";
import { DeleteButton } from "./RowActions";

const STATUSES = ["NEW", "IN_PROGRESS", "CONTACTED", "QUOTED", "CLOSED"];

export function InquiryControls({ id, status, notes }: { id: string; status: string; notes: string }) {
  const router = useRouter();
  const toast = useToast();
  const [s, setS] = useState(status);
  const [n, setN] = useState(notes);
  const [busy, setBusy] = useState(false);
  async function save(next?: string) {
    setBusy(true);
    try {
      await api(`/api/admin/inquiries/${id}`, { method: "PATCH", body: { status: next || s, adminNotes: n } });
      if (next) setS(next);
      toast("success", "Inquiry updated"); router.refresh();
    } catch (e) { toast("error", errorMessage(e)); }
    setBusy(false);
  }
  return (
    <div className="card space-y-4 p-5">
      <h2 className="font-bold">Manage inquiry</h2>
      <div>
        <span className="label">Status</span>
        <div className="grid grid-cols-2 gap-2">
          {STATUSES.map((st) => (
            <button key={st} type="button" onClick={() => save(st)} disabled={busy} data-testid={`status-${st}`}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${s === st ? "border-brand-500 bg-brand-500 text-white" : "border-ink-200 hover:border-brand-400"}`}>{st.replace("_", " ")}</button>
          ))}
        </div>
      </div>
      <div><label className="label" htmlFor="notes">Internal notes</label><textarea id="notes" rows={5} className="input" value={n} onChange={(e) => setN(e.target.value)} placeholder="Follow-up notes, quotation number, next steps…" /></div>
      <button onClick={() => save()} disabled={busy} className="btn-primary w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save notes</button>
      <div className="border-t border-ink-100 pt-3"><DeleteButton url={`/api/admin/inquiries/${id}`} confirmText="Delete this inquiry and its files permanently?" label="Delete inquiry" onDone={() => router.push("/admin/inquiries")} /></div>
    </div>
  );
}
