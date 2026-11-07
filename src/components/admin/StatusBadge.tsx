import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  NEW: "bg-brand-100 text-brand-800", IN_PROGRESS: "bg-blue-100 text-blue-800", CONTACTED: "bg-violet-100 text-violet-800",
  QUOTED: "bg-green-100 text-green-800", CLOSED: "bg-ink-100 text-ink-600",
  PUBLISHED: "bg-green-100 text-green-800", DRAFT: "bg-ink-100 text-ink-600", SCHEDULED: "bg-amber-100 text-amber-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", STYLES[status] || "bg-ink-100")}>{status.replace("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</span>;
}
