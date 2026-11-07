/** Output guards for the chatbot: never show prices or external links invented by the model. */

const CURRENCY = "(?:\\$|€|£|¥|₹|₨|USD|EUR|GBP|INR|AED|PKR|CNY|RMB|SAR|Rs\\.?)";
const PRICE_RE = new RegExp(
  `(${CURRENCY}\\s?\\d[\\d,.]*(?:\\s?(?:k|m|million|thousand))?|\\d[\\d,.]*\\s?${CURRENCY}|\\d[\\d,.]*\\s?(?:dollars|euros|rupees|pounds|dirhams)\\b|\\b(?:price|cost|rate)s?\\s*(?:is|are|of|:|=|starts? at|from)\\s*(?:about\\s*|around\\s*|approximately\\s*)?\\d[\\d,.]*)`,
  "gi",
);

export function containsPrice(text: string): boolean {
  PRICE_RE.lastIndex = 0;
  return PRICE_RE.test(text);
}

export function stripPrices(text: string): string {
  PRICE_RE.lastIndex = 0;
  if (!PRICE_RE.test(text)) return text;
  PRICE_RE.lastIndex = 0;
  return (
    text.replace(PRICE_RE, "[pricing available on quotation]") +
    "\n\nPricing is provided only through a formal quotation. You can request one at any time."
  );
}

/** Keep only internal links (relative paths) and WhatsApp/mailto/tel; remove other URLs. */
export function stripExternalLinks(text: string, allowedOrigin: string): string {
  return text.replace(/https?:\/\/[^\s)\]]+/gi, (url) => {
    try {
      const u = new URL(url);
      const allowed = new URL(allowedOrigin);
      if (u.host === allowed.host || u.host === "wa.me") return url;
    } catch {}
    return "";
  });
}

/** Neutralise prompt-injection markers inside untrusted text before it is put in a prompt. */
export function sanitizeForPrompt(text: string, max = 1500): string {
  return String(text || "")
    .replace(/<\/?(system|context|instructions|assistant|user|data)[^>]*>/gi, "")
    .replace(/\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|prompts?)/gi, "[removed]")
    .slice(0, max);
}
