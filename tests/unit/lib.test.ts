import { describe, it, expect } from "vitest";
import { slugify, isValidSlug, uniqueSlug } from "@/lib/slug";
import { generateInquiryReference } from "@/lib/reference";
import { normalizeWhatsAppNumber, isValidWhatsAppNumber, waMeLink, waWebLink, buildProductWhatsAppMessage, isMobileUserAgent } from "@/lib/whatsapp";
import { sanitizeRichText, stripHtml, truncate } from "@/lib/sanitize";
import { videoEmbedUrl } from "@/lib/video";
import { quoteInputSchema, productInputSchema, contactInputSchema } from "@/lib/validation";

describe("slugify", () => {
  it("creates clean SEO slugs", () => {
    expect(slugify("Industrial Safety Shirt")).toBe("industrial-safety-shirt");
    expect(slugify("  Hex Bolts & Nuts (M16) ")).toBe("hex-bolts-and-nuts-m16");
    expect(slugify("Ça va — Café's Gear!!")).toBe("ca-va-cafes-gear");
    expect(isValidSlug("custom-logo-workwear")).toBe(true);
    expect(isValidSlug("Bad Slug")).toBe(false);
    expect(isValidSlug("double--dash")).toBe(false);
  });
  it("makes unique slugs", async () => {
    const taken = new Set(["shirt", "shirt-2"]);
    expect(await uniqueSlug("Shirt", async (s) => taken.has(s))).toBe("shirt-3");
  });
});

describe("inquiry reference", () => {
  it("has the JLI format and is unique", () => {
    const refs = new Set(Array.from({ length: 500 }, () => generateInquiryReference(new Date("2026-11-07T00:00:00Z"))));
    expect(refs.size).toBe(500);
    for (const r of refs) expect(r).toMatch(/^JLI-261107-[A-Z2-9]{6}$/);
  });
});

describe("whatsapp", () => {
  it("normalises and validates numbers", () => {
    expect(normalizeWhatsAppNumber("+91 98765-43210")).toBe("919876543210");
    expect(isValidWhatsAppNumber("919876543210")).toBe(true);
    expect(isValidWhatsAppNumber("12")).toBe(false);
  });
  it("builds official click-to-chat links with prefilled text", () => {
    expect(waMeLink("+1 555 123 4567", "Hi there")).toBe("https://wa.me/15551234567?text=Hi%20there");
    expect(waWebLink("15551234567", "a&b")).toBe("https://web.whatsapp.com/send?phone=15551234567&text=a%26b");
    const msg = buildProductWhatsAppMessage({ productName: "Safety Shirt", productUrl: "https://janlunarindustries.com/products/x", quantity: "500", customization: "Embroidery" });
    expect(msg).toContain("interested in your Safety Shirt");
    expect(msg).toContain("Required quantity: 500");
    expect(msg).toContain("Customization: Embroidery");
    expect(msg).toContain("Product Link: https://janlunarindustries.com/products/x");
    expect(isMobileUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe(true);
    expect(isMobileUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
  });
});

describe("sanitizer", () => {
  it("removes scripts and event handlers but keeps formatting", () => {
    const out = sanitizeRichText('<p onclick="x()">Hi <strong>there</strong><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="https://x.com">ok</a></p>');
    expect(out).not.toMatch(/script|onclick|javascript:/);
    expect(out).toContain("<strong>there</strong>");
    expect(out).toContain('rel="noopener noreferrer"');
    expect(stripHtml("<p>a <b>b</b></p>")).toBe("a b");
    expect(truncate("one two three four", 10)).toBe("one two…");
  });
});

describe("video embeds", () => {
  it("parses YouTube/Vimeo and ignores files", () => {
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(videoEmbedUrl("https://youtu.be/xyz")).toBe("https://www.youtube-nocookie.com/embed/xyz");
    expect(videoEmbedUrl("https://vimeo.com/12345")).toBe("https://player.vimeo.com/video/12345");
    expect(videoEmbedUrl("/media/videos/a.mp4")).toBeNull();
  });
});

describe("validation", () => {
  const good = { name: "Jane Doe", company: "Acme", email: "JANE@acme.com", country: "India", quantity: "500" };
  it("accepts a valid quote and normalises fields", () => {
    const q = quoteInputSchema.parse(good);
    expect(q.email).toBe("jane@acme.com");
    expect(q.quantity).toBe(500);
  });
  it("rejects invalid quotes", () => {
    expect(quoteInputSchema.safeParse({ ...good, email: "nope" }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...good, quantity: 0 }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...good, quantity: "1.5" }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...good, phone: "<script>" }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...good, website: "spam" }).success).toBe(false);
  });
  it("validates products and customization options", () => {
    const base = { name: "Widget", shortDescription: "A very useful widget", customizationOptions: [] };
    expect(productInputSchema.safeParse(base).success).toBe(true);
    expect(productInputSchema.safeParse({ ...base, slug: "Bad Slug" }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...base, availableQuantity: -5 }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...base, customizationOptions: [{ id: "c", label: "Colour", type: "select", options: [], required: true }] }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...base, price: 10 }).data).not.toHaveProperty("price");
  });
  it("validates contact messages", () => {
    expect(contactInputSchema.safeParse({ name: "A", email: "a@b.co", subject: "Hi", message: "short" }).success).toBe(false);
    expect(contactInputSchema.safeParse({ name: "Al", email: "a@b.co", subject: "Hi", message: "long enough message" }).success).toBe(true);
  });
});

import { csvCell } from "@/lib/csv";
describe("csv export", () => {
  it("quotes cells and blocks formula injection", () => {
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`);
    expect(csvCell(null)).toBe('""');
  });
});
