"use client";
import { useState } from "react";

export function InquiryChart({ days }: { days: { date: string; quote: number; contact: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.quote + d.contact));
  const total = days.reduce((a, d) => a + d.quote + d.contact, 0);
  const h = hover !== null ? days[hover] : null;
  return (
    <div>
      <div className="flex items-end justify-between">
        <div><p className="text-3xl font-black">{total}</p><p className="text-xs text-ink-500">inquiries in the last 30 days</p></div>
        <div className="flex gap-4 text-xs"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" />Quotes</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ink-800" />Contact</span></div>
      </div>
      <div className="relative mt-5 flex h-44 items-end gap-[3px]" onMouseLeave={() => setHover(null)} role="img" aria-label={`Bar chart: ${total} inquiries over 30 days`}>
        {days.map((d, i) => {
          const qh = (d.quote / max) * 100, ch = (d.contact / max) * 100;
          return (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)}>
              <div className="w-full origin-bottom animate-[grow_.7s_cubic-bezier(.2,.7,.2,1)_both] rounded-t-[3px] bg-ink-800" style={{ height: `${ch}%`, animationDelay: `${i * 18}ms` }} />
              <div className="w-full origin-bottom animate-[grow_.7s_cubic-bezier(.2,.7,.2,1)_both] bg-brand-500 transition group-hover:bg-brand-400" style={{ height: `${qh}%`, animationDelay: `${i * 18}ms`, borderRadius: ch ? 0 : "3px 3px 0 0" }} />
              {d.quote + d.contact === 0 && <div className="h-[2px] w-full rounded bg-ink-100" />}
            </div>
          );
        })}
        {h && (
          <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-lg bg-ink-950 px-3 py-1.5 text-xs text-white shadow-lg">
            {new Date(h.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}: <b className="text-brand-400">{h.quote}</b> quotes · <b>{h.contact}</b> contact
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-ink-400"><span>{new Date(days[0].date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span><span>Today</span></div>
      <style>{`@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}`}</style>
    </div>
  );
}

const COLORS: Record<string, string> = { NEW: "#F26B1D", IN_PROGRESS: "#3B82F6", CONTACTED: "#8B5CF6", QUOTED: "#16A34A", CLOSED: "#A9ABB4" };

export function StatusDonut({ data }: { data: { status: string; count: number }[] }) {
  const total = data.reduce((a, d) => a + d.count, 0);
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Inquiries by status">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#f6f6f7" strokeWidth="18" />
        {total > 0 && data.map((d) => {
          const len = (d.count / total) * C;
          const el = <circle key={d.status} cx="70" cy="70" r={R} fill="none" stroke={COLORS[d.status]} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} className="transition-all duration-700" />;
          acc += len;
          return el;
        })}
        <text x="70" y="70" textAnchor="middle" dominantBaseline="central" transform="rotate(90 70 70)" className="fill-ink-900 text-[22px] font-black">{total}</text>
      </svg>
      <ul className="space-y-1.5 text-sm">
        {data.map((d) => <li key={d.status} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[d.status] }} /><span className="w-24 capitalize text-ink-600">{d.status.replace("_", " ").toLowerCase()}</span><b>{d.count}</b></li>)}
      </ul>
    </div>
  );
}
