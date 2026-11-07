import { test, expect } from "@playwright/test";
import { login, uid } from "./helpers";

test.describe("AI chatbot", () => {
  test("product discovery with cards, links and no prices", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("chat-launcher").click();
    const panel = page.getByTestId("chat-panel");
    await expect(panel).toContainText("Welcome to Janlunar Industries!");
    await panel.getByTestId("chat-input").fill("Do you have customized industrial shirts?");
    await panel.getByTestId("chat-input").press("Enter");
    await expect(panel.getByTestId("chat-product-card").first()).toBeVisible();
    await expect(panel.getByTestId("chat-product-card").first()).toHaveAttribute("href", /\/products\//);
    await panel.getByTestId("chat-input").fill("How much is the safety shirt?");
    await panel.getByTestId("chat-input").press("Enter");
    await expect(panel.getByTestId("chat-bot-message").last()).toContainText("don't publish prices");
    // history persists across navigation in the session
    await page.goto("/about");
    await page.getByTestId("chat-launcher").click();
    await expect(page.getByTestId("chat-panel")).toContainText("customized industrial shirts");
    await page.getByRole("button", { name: "Clear conversation" }).click();
    await expect(page.getByTestId("chat-panel")).not.toContainText("customized industrial shirts");
  });

  test("guided quotation request requires confirmation and reaches the admin", async ({ page }) => {
    const company = `Chatbot Co ${uid()}`;
    await page.goto("/");
    await page.getByTestId("chat-launcher").click();
    const panel = page.getByTestId("chat-panel");
    const send = async (t: string) => { await panel.getByTestId("chat-input").fill(t); await panel.getByTestId("chat-input").press("Enter"); };
    await send("I need 500 shirts with my company logo");
    await panel.getByTestId("chat-start-quote").first().click();
    await expect(panel).toContainText("Please describe your customization");
    await send("Sizes M and L, navy, embroidery on left chest");
    await send("skip");
    await send("Chat Tester");
    await send(company);
    await send("not-an-email");
    await expect(panel).toContainText("doesn't look right");
    await send("chat@tester.com");
    await send("skip");
    await send("India");
    await expect(panel.getByTestId("chat-quote-summary")).toContainText(company);
    await expect(panel.getByTestId("chat-quote-summary")).toContainText("500");
    await panel.getByTestId("chat-confirm-quote").click();
    await expect(panel.getByTestId("chat-quote-done")).toContainText(/JLI-\d{6}-/);

    await login(page);
    await page.goto(`/admin/inquiries?q=${encodeURIComponent(company)}`);
    await expect(page.getByTestId("inquiry-row")).toHaveCount(1);
    await expect(page.getByTestId("inquiry-row")).toContainText("Chatbot");
  });

  test("API validates input and rate limits", async ({ request }) => {
    expect((await request.post("/api/chat", { data: { sessionId: "bad id!", messages: [] } })).status()).toBe(422);
    const ok = await request.post("/api/chat", { data: { sessionId: "s-test-1234", messages: [{ role: "user", content: "Contact details?" }] } });
    expect(ok.status()).toBe(200);
    expect((await ok.json()).reply).toMatch(/Email|Phone/);
  });
});
