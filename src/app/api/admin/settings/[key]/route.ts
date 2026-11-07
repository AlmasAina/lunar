import { handle, readJson, ok, fail } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { getSetting, saveSetting, isSettingKey } from "@/server/services/settings";
import { logActivity } from "@/server/activity";
import { revalidateContent } from "@/server/cached";

type Ctx = { params: Promise<{ key: string }> };
const ADMIN_ONLY = new Set(["chatbot", "whatsapp", "seo"]);

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdminApi();
  const { key } = await params;
  if (!isSettingKey(key)) return fail(404, "Unknown settings section");
  return ok(await getSetting(key));
});

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  const { key } = await params;
  if (!isSettingKey(key)) return fail(404, "Unknown settings section");
  const admin = await requireAdminApi(ADMIN_ONLY.has(key) ? "ADMIN" : "EDITOR");
  const saved = await saveSetting(key, await readJson(req));
  await logActivity(admin.id, "update", "settings", `Updated ${key} settings`);
  revalidateContent("settings");
  return ok(saved);
});
