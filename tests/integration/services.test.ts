import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { createProduct, updateProduct, getProductBySlug, listPublishedProducts, deleteProduct } from "@/server/services/products";
import { createPost, getPostBySlug, listLivePosts, updatePost } from "@/server/services/blogs";
import { createQuoteInquiry, createContactInquiry } from "@/server/services/inquiries";
import { findRedirect } from "@/server/services/redirects";
import { getSetting, saveSetting } from "@/server/services/settings";
import { initUpload, readTicket, receiveDirectUpload } from "@/server/storage/uploads";
import { rateLimit } from "@/server/rate-limit";
import { answerChat } from "@/server/ai/chat";
import { containsPrice } from "@/server/ai/guard";

async function reset() {
  await prisma.$transaction([
    prisma.inquiryFile.deleteMany(), prisma.inquiry.deleteMany(), prisma.productMedia.deleteMany(), prisma.product.deleteMany(),
    prisma.category.deleteMany(), prisma.blogPost.deleteMany(), prisma.blogCategory.deleteMany(), prisma.redirect.deleteMany(),
    prisma.setting.deleteMany(), prisma.faq.deleteMany(), prisma.chatLog.deleteMany(), prisma.rateLimit.deleteMany(),
  ]);
}

const shirt = {
  name: "Test Safety Shirt", shortDescription: "Hi-vis safety shirt for industrial teams", description: "<p>Great <script>alert(1)</script>shirt</p>",
  published: true, availableQuantity: 1000, moq: 100, unit: "pcs", specifications: [{ label: "Material", value: "Poly-cotton" }],
  customizationOptions: [
    { id: "color", label: "Colour", type: "select", options: ["Orange", "Navy"], required: true },
    { id: "branding", label: "Logo branding", type: "select", options: ["Embroidery", "Printing"], required: false },
  ],
  media: [{ type: "IMAGE", url: "/media/a.webp", alt: "front" }, { type: "IMAGE", url: "/media/b.webp", alt: "back" }, { type: "VIDEO", url: "https://youtu.be/abc", alt: "" }],
};

beforeAll(reset);
afterAll(async () => { await reset(); await prisma.$disconnect(); });

describe("products", () => {
  it("creates products with unique slugs, sanitized HTML and ordered media", async () => {
    const a = await createProduct(shirt);
    const b = await createProduct(shirt);
    expect(a.slug).toBe("test-safety-shirt");
    expect(b.slug).toBe("test-safety-shirt-2");
    const p = await getProductBySlug(a.slug);
    expect(p?.description).not.toContain("script");
    expect(p?.media.filter((m) => m.type === "IMAGE").map((m) => m.alt)).toEqual(["front", "back"]);
    expect(p?.media.filter((m) => m.type === "VIDEO")).toHaveLength(1);
    expect(p).not.toHaveProperty("price");
  });

  it("rejects duplicate slugs and MOQ above available quantity", async () => {
    await expect(createProduct({ ...shirt, slug: "test-safety-shirt" })).rejects.toMatchObject({ status: 409 });
    await expect(createProduct({ ...shirt, moq: 5000 })).rejects.toMatchObject({ status: 422 });
  });

  it("changing a slug records a 301 redirect without chains", async () => {
    const p = await createProduct({ ...shirt, slug: "redirect-me" });
    await updateProduct(p.id, { ...shirt, slug: "redirect-me-v2" });
    await updateProduct(p.id, { ...shirt, slug: "redirect-me-v3" });
    expect((await findRedirect("/products/redirect-me"))?.toPath).toBe("/products/redirect-me-v3");
    expect((await findRedirect("/products/redirect-me-v2"))?.toPath).toBe("/products/redirect-me-v3");
    expect(await getProductBySlug("redirect-me")).toBeNull();
    // reorder images
    await updateProduct(p.id, { ...shirt, slug: "redirect-me-v3", media: [shirt.media[1], shirt.media[0]] });
    expect((await getProductBySlug("redirect-me-v3"))?.media.map((m) => m.alt)).toEqual(["back", "front"]);
  });

  it("hides unpublished products publicly but allows preview", async () => {
    const d = await createProduct({ ...shirt, slug: "draft-item", published: false });
    expect(await getProductBySlug("draft-item")).toBeNull();
    expect(await getProductBySlug("draft-item", true)).not.toBeNull();
    const list = await listPublishedProducts({ q: "Safety" });
    expect(list.items.find((i) => i.id === d.id)).toBeUndefined();
    await deleteProduct(d.id);
  });
});

describe("blogs", () => {
  it("publishes now, schedules future posts and keeps drafts private", async () => {
    await createPost({ title: "Live post", content: "<p>Hello world</p>", status: "PUBLISHED" });
    await createPost({ title: "Future post", content: "<p>x</p>", status: "PUBLISHED", publishedAt: new Date(Date.now() + 864e5).toISOString() });
    const draft = await createPost({ title: "Draft post", content: "<p>x</p>", status: "DRAFT" });
    const live = await listLivePosts();
    expect(live.items.map((p) => p.slug)).toEqual(["live-post"]);
    expect(await getPostBySlug("future-post")).toBeNull();
    expect(await getPostBySlug("draft-post", true)).not.toBeNull();
    expect((await getPostBySlug("live-post"))?.excerpt).toBe("Hello world");
    await updatePost(draft.id, { title: "Draft post", slug: "renamed-draft", content: "<p>x</p>", status: "DRAFT" });
    expect((await findRedirect("/blogs/draft-post"))?.toPath).toBe("/blogs/renamed-draft");
  });
});

describe("inquiries", () => {
  it("validates MOQ and required customization, then stores the inquiry with a reference", async () => {
    const p = await getProductBySlug("test-safety-shirt");
    const base = { name: "Jane Buyer", company: "Acme Ltd", email: "jane@acme.com", country: "India", productId: p!.id };
    await expect(createQuoteInquiry({ ...base, quantity: 10, customization: { color: "Orange" } })).rejects.toMatchObject({ status: 422 });
    await expect(createQuoteInquiry({ ...base, quantity: 500, customization: {} })).rejects.toMatchObject({ status: 422 });
    await expect(createQuoteInquiry({ ...base, quantity: 500, customization: { color: "Purple" } })).rejects.toMatchObject({ status: 422 });

    // artwork upload through a signed ticket (local storage)
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
    const init = await initUpload("artwork", { name: "logo.png", type: "image/png", size: png.length });
    await receiveDirectUpload(await readTicket(init.ticket), png);

    const inq = await createQuoteInquiry({ ...base, quantity: 500, customization: { color: "Orange", branding: "Embroidery" }, requirements: "Left chest logo" }, { artworkTickets: [init.ticket] });
    expect(inq.reference).toMatch(/^JLI-\d{6}-[A-Z2-9]{6}$/);
    const stored = await prisma.inquiry.findUnique({ where: { id: inq.id }, include: { files: true } });
    expect(stored?.status).toBe("NEW");
    expect(stored?.productName).toBe("Test Safety Shirt");
    expect(stored?.customization).toEqual({ Colour: "Orange", "Logo branding": "Embroidery" });
    expect(stored?.files[0].mimeType).toBe("image/png");
    expect(stored?.files[0].storageKey.startsWith("private/")).toBe(true);
  });

  it("rejects disguised uploads and forged tickets", async () => {
    const exe = Buffer.from("MZ fake exe file");
    const init = await initUpload("artwork", { name: "logo.png", type: "image/png", size: exe.length });
    await expect(receiveDirectUpload(await readTicket(init.ticket), exe)).rejects.toMatchObject({ status: 415 });
    await expect(readTicket("forged.token.value")).rejects.toMatchObject({ status: 400 });
    await expect(initUpload("artwork", { name: "x.exe", type: "application/x-msdownload", size: 10 })).rejects.toMatchObject({ status: 415 });
    await expect(initUpload("artwork", { name: "x.png", type: "image/png", size: 50 * 1024 * 1024 })).rejects.toMatchObject({ status: 413 });
  });

  it("chatbot quotes skip required options but still validate MOQ; contact messages are stored", async () => {
    const p = await getProductBySlug("test-safety-shirt");
    const ok = await createQuoteInquiry({ name: "Bot User", company: "Co", email: "b@co.com", country: "UAE", productId: p!.id, quantity: 500, requirements: "Navy, embroidery" }, { type: "CHATBOT" });
    expect(ok.type).toBe("CHATBOT");
    const c = await createContactInquiry({ name: "Sam", email: "sam@x.com", subject: "Hello", message: "I have a general question" });
    expect(c.type).toBe("CONTACT");
  });
});

describe("settings", () => {
  it("merges defaults, sanitizes rich text and validates WhatsApp numbers", async () => {
    expect((await getSetting("home")).hero.title).toBeTruthy();
    await saveSetting("about", { intro: { body: "<p>Hi<script>x</script></p>" } });
    const about = await getSetting("about");
    expect(about.intro.body).toBe("<p>Hi</p>");
    expect(about.mission.title).toBe("Our mission");
    await expect(saveSetting("whatsapp", { number: "12" })).rejects.toMatchObject({ status: 422 });
    expect((await saveSetting("whatsapp", { enabled: true, number: "+91 98765 43210" })).number).toBe("919876543210");
  });
});

describe("rate limiting", () => {
  it("blocks after the limit within a window", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await rateLimit("test:ip", 3, 60));
    expect(results).toEqual([true, true, true, false]);
  });
});

describe("chatbot (database retrieval mode)", () => {
  const ask = (q: string) => answerChat({ sessionId: "test-session-1", messages: [{ role: "user", content: q }] });

  it("finds real products with links and customization options", async () => {
    const r = await ask("Do you have customized industrial shirts?");
    expect(r.products[0].url).toMatch(/^\/products\/test-safety-shirt/);
    expect(r.reply).toContain("Colour: Orange, Navy");
    expect(r.actions).toContain("quote");
  });
  it("reports only database quantities and MOQ", async () => {
    const r = await ask("What is the MOQ for the safety shirt?");
    expect(r.reply).toMatch(/Minimum order quantity: 100 pcs/);
    expect(r.reply).toMatch(/Available quantity: 1,000 pcs/);
  });
  it("never reveals or invents prices", async () => {
    const r = await ask("How much does the safety shirt cost per piece in USD?");
    expect(r.intent).toBe("price");
    expect(containsPrice(r.reply)).toBe(false);
    expect(r.actions).toContain("quote");
  });
  it("guides quotation requests and pre-fills product and quantity", async () => {
    const r = await ask("I need 500 shirts with my company logo");
    expect(r.intent).toBe("quote");
    expect(r.quotePrefill?.quantity).toBe(500);
    expect(r.quotePrefill?.productSlug).toMatch(/test-safety-shirt/);
  });
  it("admits unknown answers, offers WhatsApp and logs it as unanswered", async () => {
    const r = await ask("Do you sell submarine periscopes?");
    expect(r.answered).toBe(false);
    expect(r.actions).toContain("whatsapp");
    await new Promise((res) => setTimeout(res, 100));
    expect(await prisma.chatLog.count({ where: { answered: false, question: { contains: "periscopes" } } })).toBe(1);
  });
  it("does not leak inquiries or unpublished products", async () => {
    await createProduct({ ...shirt, name: "Secret Prototype Shirt", slug: "secret-prototype", published: false });
    const r = await ask("secret prototype shirt and jane@acme.com inquiry");
    expect(JSON.stringify(r)).not.toContain("secret-prototype");
    expect(JSON.stringify(r)).not.toContain("jane@acme.com");
  });
});
