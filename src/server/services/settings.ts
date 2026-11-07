import { prisma } from "@/lib/db";
import { SETTING_DEFAULTS, SETTING_KEYS, type SettingKey, type SettingValue } from "./settings-defaults";
import { normalizeWhatsAppNumber, isValidWhatsAppNumber } from "@/lib/whatsapp";
import { sanitizeRichText } from "@/lib/sanitize";
import { HttpError } from "../auth/guard";

type Json = unknown;

/** Deep-merge saved value over defaults so new fields always have a value. Arrays are replaced, not merged. */
export function mergeDeep<T>(defaults: T, saved: Json): T {
  if (saved === undefined || saved === null) return defaults;
  if (Array.isArray(defaults)) return (Array.isArray(saved) ? saved : defaults) as T;
  if (typeof defaults === "object" && defaults !== null) {
    if (typeof saved !== "object" || Array.isArray(saved)) return defaults;
    const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
    for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
      out[k] = k in out ? mergeDeep(out[k], v) : v;
    }
    return out as T;
  }
  if (typeof defaults === "number") return (typeof saved === "number" ? saved : Number(saved) || defaults) as T;
  if (typeof defaults === "boolean") return (typeof saved === "boolean" ? saved : defaults) as T;
  return (typeof saved === "string" ? saved : defaults) as T;
}

export function isSettingKey(k: string): k is SettingKey {
  return (SETTING_KEYS as string[]).includes(k);
}

export async function getSetting<K extends SettingKey>(key: K): Promise<SettingValue<K>> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return mergeDeep(SETTING_DEFAULTS[key], row?.value) as SettingValue<K>;
}

export async function getSettings<K extends SettingKey>(keys: K[]): Promise<{ [P in K]: SettingValue<P> }> {
  const rows = await prisma.setting.findMany({ where: { key: { in: keys } } });
  const out = {} as { [P in K]: SettingValue<P> };
  for (const k of keys) {
    out[k] = mergeDeep(SETTING_DEFAULTS[k], rows.find((r) => r.key === k)?.value) as SettingValue<typeof k>;
  }
  return out;
}

const RICH_FIELDS = new Set(["body"]);

/** Recursively sanitize any rich text "body" fields and trim strings. */
function cleanValue(v: unknown, keyName = ""): unknown {
  if (typeof v === "string") {
    const s = v.slice(0, 50_000);
    return RICH_FIELDS.has(keyName) ? sanitizeRichText(s) : s;
  }
  if (Array.isArray(v)) return v.slice(0, 200).map((x) => cleanValue(x, keyName));
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) o[k] = cleanValue(val, k);
    return o;
  }
  return v;
}

export async function saveSetting<K extends SettingKey>(key: K, value: unknown): Promise<SettingValue<K>> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new HttpError(422, "Invalid settings payload");
  let merged = mergeDeep(SETTING_DEFAULTS[key], cleanValue(value)) as SettingValue<K>;
  if (key === "whatsapp") {
    const w = merged as SettingValue<"whatsapp">;
    const n = normalizeWhatsAppNumber(w.number);
    if (n && !isValidWhatsAppNumber(n)) {
      throw new HttpError(422, "Please enter a valid WhatsApp number in international format", {
        number: "Use international format, digits only, e.g. 919876543210",
      });
    }
    merged = { ...w, number: n } as SettingValue<K>;
  }
  if (key === "chatbot") {
    const c = merged as SettingValue<"chatbot">;
    const t = Math.min(1, Math.max(0, Number(c.temperature) || 0));
    merged = {
      ...c,
      temperature: t,
      suggestedQuestions: c.suggestedQuestions.map((q) => String(q).trim()).filter(Boolean).slice(0, 8),
      provider: ["env", "bedrock", "none"].includes(c.provider) ? c.provider : "env",
    } as SettingValue<K>;
  }
  await prisma.setting.upsert({
    where: { key },
    update: { value: merged as object },
    create: { key, value: merged as object },
  });
  return merged;
}
