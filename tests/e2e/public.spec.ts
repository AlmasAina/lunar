import { test, expect } from "@playwright/test";
import { fixtures, uid } from "./helpers";

test.describe("public website", () => {
  test("home page renders key sections without console errors and no prices", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Engineered for industry");
    await expect(page.getByRole("heading", { name: "Featured Products" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Insights & Guides" })).toBeVisible();
    await expect(page.locator("footer")).toContainText("Janlunar Industries");
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/\$\s?\d|USD\s?\d|price:\s?\d/i);
    expect(errors).toEqual([]);
  });

  test("product catalog search, filter and product detail with SEO data", async ({ page }) => {
    await page.goto("/products");
    await page.getByLabel("Search products").fill("flange");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.getByTestId("product-row").or(page.locator("article"))).toHaveCount(1);
    await page.getByRole("link", { name: "View Details" }).first().click();
    await expect(page).toHaveURL(/\/products\/forged-steel-weld-neck-flange$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/products\/forged-steel-weld-neck-flange$/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Flange/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const product = ld.map((s) => JSON.parse(s)).find((d) => d["@type"] === "Product");
    expect(product.name).toBe("Forged Steel Weld-Neck Flange");
    expect(product.offers).toBeUndefined();
    expect(product.aggregateRating).toBeUndefined();
    expect(ld.some((s) => s.includes("BreadcrumbList"))).toBe(true);
    await expect(page.getByRole("heading", { name: "Technical specifications" })).toBeVisible();
    await expect(page.getByText("Minimum order (MOQ)")).toBeVisible();
  });

  test("category landing page and 404 handling", async ({ page }) => {
    await page.goto("/products/category/workwear");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Industrial Workwear");
    const res = await page.goto("/products/this-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("This page could not be found")).toBeVisible();
    expect((await page.request.get("/random/missing/page")).status()).toBe(404);
  });

  test("product gallery: images, videos and copy link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/products/industrial-safety-shirt");
    await page.getByRole("button", { name: "Next image" }).click({ force: true });
    await expect(page.getByText("2 / 3")).toBeVisible();
    await page.getByTestId("videos-tab").click();
    await expect(page.getByTestId("video-player").locator("video")).toBeVisible();
    await page.getByTestId("copy-link").click();
    await expect(page.getByText("Link copied")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/products\/industrial-safety-shirt$/);
  });

  test("request a quote with customization and logo upload", async ({ page }) => {
    const f = await fixtures();
    await page.goto("/products/industrial-safety-shirt");
    const form = page.getByTestId("quote-form");
    await form.getByRole("button", { name: "Submit Quotation Request" }).click();
    await expect(form.getByText("Please enter your name")).toBeVisible();
    await expect(form.getByText("Sizes required is required")).toBeVisible();
    await form.getByLabel("Required quantity").fill("50");
    await form.getByRole("button", { name: "Submit Quotation Request" }).click();
    await expect(form.getByText(/Minimum order quantity is 200/)).toBeVisible();

    await form.getByLabel("Required quantity").fill("600");
    await form.getByRole("button", { name: "M", exact: true }).click();
    await form.getByRole("button", { name: "L", exact: true }).click();
    await form.getByRole("radio", { name: "Navy" }).click();
    await form.getByRole("radio", { name: "Embroidery" }).click();
    await form.getByTestId("artwork-input").setInputFiles(f.png);
    await expect(form.getByText("Uploaded securely")).toBeVisible();
    await expect(form.getByText("Logo placement preview")).toBeVisible();
    await form.getByLabel("Customization & special manufacturing requirements").fill("300 M, 300 L. Logo on left chest.");
    const company = `E2E Corp ${uid()}`;
    await form.getByLabel("Full name").fill("E2E Buyer");
    await form.getByLabel("Company name").fill(company);
    await form.getByLabel("Business email").fill("buyer@e2e-corp.com");
    await form.getByLabel("Phone number").fill("+971 50 123 4567");
    await form.getByLabel("Country").selectOption("United Arab Emirates");
    await form.getByRole("button", { name: "Submit Quotation Request" }).click();
    await expect(page.getByTestId("quote-success")).toBeVisible();
    await expect(page.getByTestId("quote-reference")).toHaveText(/^JLI-\d{6}-[A-Z2-9]{6}$/);
  });

  test("artwork upload rejects disguised files", async ({ page }) => {
    const f = await fixtures();
    await page.goto("/request-quote");
    await page.getByTestId("artwork-input").setInputFiles(f.fake);
    await expect(page.getByText(/does not match an allowed type/)).toBeVisible();
  });

  test("contact form stores a message", async ({ page }) => {
    await page.goto("/contact");
    const form = page.getByTestId("contact-form");
    await form.getByLabel("Name *").fill("Contact Tester");
    await form.getByLabel("Email *").fill("contact@tester.com");
    await form.getByLabel("Subject *").fill("Partnership");
    await form.getByLabel("Message *").fill("We would like to discuss a distribution partnership.");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByTestId("contact-success")).toContainText("JLI-");
  });

  test("SEO endpoints", async ({ request }) => {
    const sm = await (await request.get("/sitemap.xml")).text();
    expect(sm).toContain("/products/industrial-safety-shirt");
    expect(sm).toContain("/blogs/industrial-workwear-guide");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Sitemap:/);
    expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
  });

  test("security: admin API requires auth and blocks cross-origin writes", async ({ request }) => {
    expect((await request.post("/api/admin/products", { data: {} })).status()).toBe(401);
    expect((await request.get("/api/admin/media")).status()).toBe(401);
    expect((await request.post("/api/inquiries/contact", { data: {}, headers: { origin: "https://evil.example" } })).status()).toBe(403);
    expect((await request.post("/api/uploads/init", { data: { purpose: "media", name: "a.png", type: "image/png", size: 10 } })).status()).toBe(401);
  });
});
