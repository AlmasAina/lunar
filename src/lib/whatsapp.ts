/** Normalise a phone number to WhatsApp click-to-chat format: digits only, international, no leading zeros/plus. */
export function normalizeWhatsAppNumber(input: string): string {
  return (input || "").replace(/[^\d]/g, "").replace(/^0+/, "");
}

export function isValidWhatsAppNumber(input: string): boolean {
  return /^[1-9]\d{7,14}$/.test(input);
}

/** Official click-to-chat link (https://wa.me/<number>?text=...). Works on mobile (app) and desktop. */
export function waMeLink(number: string, text?: string): string {
  const n = normalizeWhatsAppNumber(number);
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${n}${q}`;
}

/** Desktop browsers: open WhatsApp Web directly. */
export function waWebLink(number: string, text?: string): string {
  const n = normalizeWhatsAppNumber(number);
  const params = new URLSearchParams({ phone: n });
  if (text) params.set("text", text);
  return `https://web.whatsapp.com/send?${params.toString()}`;
}

export function isMobileUserAgent(ua: string): boolean {
  return /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
}

export function buildProductWhatsAppMessage(opts: {
  productName: string;
  productUrl: string;
  quantity?: string | number | null;
  customization?: string | null;
}): string {
  const lines = [
    `Hello Janlunar Industries, I am interested in your ${opts.productName}. I would like to discuss the product specifications, customization options, and bulk order requirements.`,
  ];
  if (opts.quantity) lines.push(`Required quantity: ${opts.quantity}`);
  if (opts.customization && opts.customization.trim()) lines.push(`Customization: ${opts.customization.trim()}`);
  lines.push(`Product Link: ${opts.productUrl}`);
  return lines.join("\n");
}
