"use client";
import { waMeLink, waWebLink, isMobileUserAgent } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="currentColor">
      <path d="M16.004 3C8.82 3 3 8.82 3 16.003c0 2.295.6 4.535 1.74 6.51L3 29l6.65-1.744A12.96 12.96 0 0 0 16.004 29C23.18 29 29 23.18 29 16.003 29 8.82 23.18 3 16.004 3Zm0 23.64c-2.03 0-4.02-.546-5.756-1.578l-.413-.245-3.946 1.035 1.053-3.847-.27-.396A10.6 10.6 0 0 1 5.36 16.003c0-5.87 4.776-10.643 10.644-10.643 5.866 0 10.64 4.773 10.64 10.643 0 5.867-4.774 10.637-10.64 10.637Zm5.835-7.97c-.32-.16-1.893-.934-2.186-1.04-.293-.107-.507-.16-.72.16-.213.32-.826 1.04-1.013 1.253-.187.213-.373.24-.693.08-.32-.16-1.35-.498-2.572-1.588-.951-.848-1.593-1.895-1.78-2.215-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.735-.987-2.375-.26-.624-.524-.54-.72-.55l-.613-.01c-.213 0-.56.08-.853.4-.293.32-1.12 1.094-1.12 2.668 0 1.574 1.147 3.095 1.307 3.308.16.213 2.258 3.447 5.47 4.833.764.33 1.36.527 1.825.674.767.244 1.465.21 2.017.127.615-.092 1.893-.773 2.16-1.52.267-.746.267-1.386.187-1.52-.08-.133-.293-.213-.613-.373Z" />
    </svg>
  );
}

/** Opens WhatsApp app on mobile and WhatsApp Web on desktop. The customer sends the message themselves. */
export function openWhatsApp(number: string, text?: string) {
  const mobile = isMobileUserAgent(navigator.userAgent);
  const url = mobile ? waMeLink(number, text) : waWebLink(number, text);
  window.open(url, "_blank", "noopener,noreferrer");
}

export function WhatsAppFloating({ number, message, className }: { number: string; message: string; className?: string }) {
  return (
    <a
      href={waMeLink(number, message)}
      onClick={(e) => { e.preventDefault(); openWhatsApp(number, message); }}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with the owner on WhatsApp"
      data-testid="whatsapp-float"
      className={cn("group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,.5)] ring-4 ring-ink-950 transition hover:scale-105", className)}
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-ink-950 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 md:block">
        Chat with the owner <span className="text-brand-400">on WhatsApp</span>
      </span>
    </a>
  );
}
