import { test, expect } from "@playwright/test";
import { fixtures, login, uid, ADMIN, createInquiryWithLogo } from "./helpers";

test.describe("admin", () => {
  test("login rejects bad credentials, protects routes and logs out", async ({ page }) => {
    await page.goto("/admin/products");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fproducts/);
    await page.getByLabel("Email").fill(ADMIN.email);
    await page.getByLabel("Password").fill("wrong-password-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Invalid email or password")).toBeVisible();
    await login(page);
    await expect(page.getByTestId("stat-total-products")).toBeVisible();
    await page.getByTestId("logout").click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("full product lifecycle: create with images & video, customize, publish, slug redirect, unpublish, delete", async ({ page }) => {
    const f = await fixtures();
    const name = `E2E Welding Jacket ${uid()}`;
    await login(page);
    await page.goto("/admin/products/new");
    await page.getByTestId("product-name").fill(name);
    const slug = await page.getByTestId("slug-input").inputValue();
    expect(slug).toMatch(/^e2e-welding-jacket-[a-z0-9]+$/);
    await page.getByTestId("product-short").fill("Flame-retardant leather welding jacket for heavy fabrication shops.");
    await page.locator(".ProseMirror").fill("Heavy-duty split leather welding jacket.");

    // multiple images
    await page.getByTestId("add-images").click();
    await page.getByTestId("media-upload-input").setInputFiles([f.jpg, f.png]);
    // freshly uploaded files are pre-selected
    await expect(page.getByText("2 selected")).toBeVisible();
    await page.getByTestId("media-insert").click();
    await expect(page.getByTestId("image-list").locator("li")).toHaveCount(2);
    // reorder
    await page.getByTestId("image-list").locator("li").nth(1).getByRole("button", { name: "Move up" }).click();
    // video upload + URL
    await page.getByTestId("add-videos").click();
    await page.getByTestId("media-upload-input").setInputFiles(f.mp4);
    await expect(page.getByText("1 selected")).toBeVisible();
    await page.getByTestId("media-insert").click();
    await page.getByPlaceholder(/paste a YouTube/).fill("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    await page.getByRole("button", { name: "Add URL" }).click();
    await expect(page.getByTestId("video-list").locator("li")).toHaveCount(2);

    // specs & quantity
    await page.getByLabel("Specification 1 label").fill("Material");
    await page.getByLabel("Specification 1 value").fill("Split cowhide leather");
    await page.getByTestId("product-qty").fill("2500");
    await page.getByTestId("product-moq").fill("50");

    // customization
    await page.getByTestId("add-custom-option").click();
    const opt = page.getByTestId("custom-option").first();
    await opt.getByPlaceholder("e.g. Logo placement").fill("Jacket size");
    await opt.getByPlaceholder(/Add choices/).fill("M, L, XL");
    await opt.getByRole("button", { name: "Add", exact: true }).click();
    await opt.getByLabel("Required").check();

    await page.getByTestId("product-category").selectOption({ label: "Industrial Workwear" });
    await page.getByTestId("product-published").check();
    await page.getByTestId("product-save").click();
    await expect(page).toHaveURL(/\/admin\/products\/c[a-z0-9]+$/);

    // public page
    const pub = await page.context().newPage();
    await pub.goto(`/products/${slug}`);
    await expect(pub.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(pub.getByText("2,500 pcs available").first()).toBeVisible();
    await expect(pub.getByText("Split cowhide leather")).toBeVisible();
    await expect(pub.getByRole("radio", { name: "XL" })).toBeVisible();
    await expect(pub.getByText("Images (2)")).toBeVisible();
    await expect(pub.getByText("Videos (2)")).toBeVisible();

    // change slug → 301
    await page.getByTestId("slug-input").fill(`${slug}-v2`);
    await expect(page.getByText(/creates a permanent 301 redirect/)).toBeVisible();
    await Promise.all([page.waitForResponse((r) => r.url().includes("/api/admin/products/") && r.request().method() === "PUT" && r.ok()), page.getByTestId("product-save").click()]);
    const r = await page.request.get(`/products/${slug}`, { maxRedirects: 0 });
    expect([301, 308]).toContain(r.status());
    expect(r.headers()["location"]).toContain(`/products/${slug}-v2`);

    // unpublish → 404, preview still works for admin
    await page.getByTestId("product-published").uncheck();
    await Promise.all([page.waitForResponse((r) => r.url().includes("/api/admin/products/") && r.request().method() === "PUT" && r.ok()), page.getByTestId("product-save").click()]);
    const gone = await pub.goto(`/products/${slug}-v2`);
    expect(gone?.status()).toBe(404);
    await page.goto(`/api/admin/preview?type=product&slug=${slug}-v2`);
    await expect(page.getByText("Preview mode")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);

    // delete
    await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
    page.once("dialog", (d) => d.accept());
    await page.getByTestId("product-row").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("No products found")).toBeVisible();
  });

  test("blog: create, publish, view; schedule hides until date", async ({ page }) => {
    const title = `E2E Guide to Hard Hats ${uid()}`;
    await login(page);
    await page.goto("/admin/blogs/new");
    await page.getByTestId("blog-title").fill(title);
    await page.locator(".ProseMirror").fill("Hard hats protect heads from falling objects.");
    await page.getByTestId("blog-status").selectOption("PUBLISHED");
    await page.getByTestId("blog-save").click();
    await expect(page).toHaveURL(/\/admin\/blogs\/c/);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await page.goto(`/blogs/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((s) => s.includes('"Article"'))).toBe(true);

    const future = `E2E Scheduled ${uid()}`;
    await page.goto("/admin/blogs/new");
    await page.getByTestId("blog-title").fill(future);
    await page.getByTestId("blog-status").selectOption("PUBLISHED");
    await page.getByTestId("blog-date").fill("2030-01-01T10:00");
    await page.getByTestId("blog-save").click();
    await expect(page.getByText("Post scheduled")).toBeVisible();
    const res = await page.request.get(`/blogs/${future.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
    expect(res.status()).toBe(404);
  });

  test("homepage, About Us and WhatsApp settings are editable and reflected on the site", async ({ page }) => {
    await login(page);
    const headline = `Built tough ${uid()}`;
    await page.goto("/admin/content/home");
    await page.getByLabel("Headline", { exact: true }).fill(headline);
    await page.getByTestId("settings-save").click();
    await expect(page.getByText("Changes saved and published")).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(headline);
    // restore the original headline
    await page.goto("/admin/content/home");
    await page.getByLabel("Headline", { exact: true }).fill("Engineered for industry.");
    await page.getByTestId("settings-save").click();
    await expect(page.getByText("Changes saved and published")).toBeVisible();

    const mission = `Mission ${uid()}`;
    await page.goto("/admin/content/about");
    await page.getByLabel("Mission statement").fill(mission);
    await page.getByTestId("settings-save").click();
    await expect(page.getByText("Changes saved and published")).toBeVisible();
    await page.goto("/about");
    await expect(page.getByText(mission)).toBeVisible();

    await page.goto("/admin/whatsapp");
    await page.getByLabel("Owner's WhatsApp number").fill("12");
    await page.getByTestId("save-whatsapp").click();
    await expect(page.getByText(/valid WhatsApp number/).first()).toBeVisible();
    await page.getByLabel("Owner's WhatsApp number").fill("+91 98765 43210");
    await page.getByLabel("Show WhatsApp button on the website").check();
    await page.getByTestId("save-whatsapp").click();
    await expect(page.getByText("Changes saved and published")).toBeVisible();

    await page.goto("/products/industrial-safety-shirt");
    await expect(page.getByTestId("whatsapp-float")).toHaveAttribute("href", /^https:\/\/wa\.me\/919876543210\?text=/);
    await page.getByTestId("quote-form").getByLabel("Required quantity").fill("750");
    await page.getByTestId("product-whatsapp").last().click();
    const msg = await page.getByTestId("whatsapp-message").inputValue();
    expect(msg).toContain("interested in your Industrial Safety Shirt");
    expect(msg).toContain("Required quantity: 750");
    expect(msg).toMatch(/Product Link: http.*\/products\/industrial-safety-shirt/);
    await page.getByTestId("whatsapp-message").fill(msg + "\nEdited by customer");
    // capture the click-to-chat URL instead of leaving the test browser
    await page.evaluate(() => { (window as unknown as { __opened: string[] }).__opened = []; window.open = ((u: string) => { (window as unknown as { __opened: string[] }).__opened.push(u); return null; }) as typeof window.open; });
    await page.getByTestId("whatsapp-open").click();
    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened[0]);
    expect(opened).toMatch(/^https:\/\/web\.whatsapp\.com\/send\?phone=919876543210&text=/);
    expect(new URL(opened).searchParams.get("text")).toContain("Edited by customer");
  });

  test("inquiries can be viewed with files and status updated", async ({ page }) => {
    const company = `Status Co ${uid()}`;
    await createInquiryWithLogo(page.request, company);
    await login(page);
    await page.goto(`/admin/inquiries?q=${encodeURIComponent(company)}`);
    await page.getByTestId("inquiry-row").first().getByRole("link").first().click();
    await expect(page.getByRole("heading", { name: /Inquiry JLI-/ })).toBeVisible();
    await page.getByTestId("status-QUOTED").click();
    await expect(page.getByText("Inquiry updated")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Quoted").first()).toBeVisible();
  });

  test("uploaded artwork is visible to admin only", async ({ page, request }) => {
    const company = `Artwork Co ${uid()}`;
    await createInquiryWithLogo(request, company);
    await login(page);
    await page.goto(`/admin/inquiries?q=${encodeURIComponent(company)}`);
    await page.getByTestId("inquiry-row").first().getByRole("link").first().click();
    const file = page.getByTestId("inquiry-file").first();
    await expect(file).toContainText("logo.png");
    const href = await file.getByRole("link", { name: "Download" }).getAttribute("href");
    expect((await page.request.get(href!)).status()).toBe(200);
    expect((await request.get(href!)).status()).toBe(401);
  });
});

test.describe("admin productivity", () => {
  test("dashboard charts, CSV export, duplicate and bulk actions", async ({ page }) => {
    await login(page);
    await expect(page.getByRole("img", { name: /Bar chart: \d+ inquiries/ })).toBeVisible();
    await expect(page.getByRole("img", { name: "Inquiries by status" })).toBeVisible();

    const csv = await page.request.get("/api/admin/inquiries/export");
    expect(csv.headers()["content-type"]).toContain("text/csv");
    expect((await csv.text()).split("\r\n")[0]).toContain('"Reference"');

    await page.goto("/admin/products?q=Hex%20Bolts");
    await page.getByRole("button", { name: "Copy" }).first().click();
    await expect(page).toHaveURL(/\/admin\/products\/c[a-z0-9]+$/);
    await expect(page.getByTestId("product-name")).toHaveValue(/\(copy\)$/);
    await expect(page.getByTestId("product-published")).not.toBeChecked();

    await page.goto("/admin/products?q=%28copy%29");
    await page.getByRole("checkbox", { name: "Select all" }).check();
    await page.getByTestId("bulk-bar").getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page.getByText(/products updated/)).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("checkbox", { name: "Select all" }).check();
    await page.getByTestId("bulk-bar").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("No products found")).toBeVisible();
  });
});
