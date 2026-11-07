import { expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync, existsSync, readdirSync, copyFileSync, writeFileSync } from "fs";
import path from "path";

export const ADMIN = { email: process.env.SEED_ADMIN_EMAIL || "admin@janlunarindustries.com", password: process.env.SEED_ADMIN_PASSWORD || "ChangeThisPassword!2026" };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const FIX = path.resolve("tests/e2e/.fixtures");
export async function fixtures() {
  mkdirSync(FIX, { recursive: true });
  const png = path.join(FIX, "logo.png");
  const jpg = path.join(FIX, "product.jpg");
  const mp4 = path.join(FIX, "clip.mp4");
  if (!existsSync(png)) await sharp({ create: { width: 200, height: 200, channels: 4, background: "#F26B1D" } }).png().toFile(png);
  if (!existsSync(jpg)) await sharp({ create: { width: 800, height: 800, channels: 3, background: "#22305A" } }).jpeg().toFile(jpg);
  if (!existsSync(mp4)) {
    const vids = path.resolve("storage/public/videos");
    const find = (d: string): string | undefined => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { const r = find(p); if (r) return r; } else if (p.endsWith(".mp4")) return p; } };
    const src = existsSync(vids) ? find(vids) : undefined;
    if (src) copyFileSync(src, mp4);
  }
  const fake = path.join(FIX, "fake.png");
  if (!existsSync(fake)) writeFileSync(fake, "MZ this is not an image");
  return { png, jpg, mp4, fake };
}

export async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
