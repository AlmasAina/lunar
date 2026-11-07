"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { api, errorMessage } from "@/lib/client-api";
import { useToast } from "./Toast";

export function ToggleFlag({ url, field, value, labels }: { url: string; field: string; value: boolean; labels: [string, string] }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try { await api(url, { method: "PATCH", body: { [field]: !value } }); router.refresh(); } catch (e) { toast("error", errorMessage(e)); }
        setBusy(false);
      }}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${value ? "bg-brand-500" : "bg-ink-200"}`}
      role="switch" aria-checked={value} aria-label={value ? labels[0] : labels[1]} title={value ? labels[0] : labels[1]}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${value ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}

export function DeleteButton({ url, confirmText, onDone, label = "Delete" }: { url: string; confirmText: string; onDone?: () => void; label?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!window.confirm(confirmText)) return;
        setBusy(true);
        try { await api(url, { method: "DELETE" }); toast("success", "Deleted"); if (onDone) onDone(); else router.refresh(); } catch (e) { toast("error", errorMessage(e)); }
        setBusy(false);
      }}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
      aria-label={label}
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}{label}
    </button>
  );
}
