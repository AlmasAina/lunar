import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="jlg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A3D" />
          <stop offset="1" stopColor="#E2560F" />
        </linearGradient>
        <mask id="jlc">
          <rect width="64" height="64" fill="#fff" />
          <circle cx="28.5" cy="31" r="11" fill="#000" />
          <rect x="0" y="0" width="64" height="30" fill="#000" />
        </mask>
      </defs>
      <path d="M17 3.5h30L62 32 47 60.5H17L2 32z" fill="#0E0F12" />
      <path d="M19.2 8h25.6L57.6 32 44.8 56H19.2L6.4 32z" fill="none" stroke="url(#jlg)" strokeWidth="2" />
      <circle cx="30" cy="34.5" r="14" fill="url(#jlg)" mask="url(#jlc)" />
      <path d="M37.5 14.5h7.5v22l-7.5 3z" fill="url(#jlg)" />
      <path d="M33 14.5h12l-3 4H33z" fill="#FFB27E" />
    </svg>
  );
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.35rem] font-black tracking-[0.06em]", dark ? "text-white" : "text-ink-900")}>
          JAN<span className="text-brand-500">LUNAR</span>
        </span>
        <span className={cn("mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.42em]", dark ? "text-ink-300" : "text-ink-500")}>
          Industries
        </span>
      </span>
    </span>
  );
}
