import "server-only";
import { unstable_cache, revalidateTag, revalidatePath } from "next/cache";
import { getSettings } from "./services/settings";
import type { SettingKey } from "./services/settings-defaults";
import { listCategoriesWithCounts } from "./services/products";

/** Bump when settings defaults gain new fields so cached merges are rebuilt. */
const SETTINGS_SCHEMA_VERSION = "2";

export const cachedSettings = <K extends SettingKey>(keys: K[]) =>
  unstable_cache(() => getSettings(keys), ["settings", SETTINGS_SCHEMA_VERSION, ...keys], { tags: ["settings"], revalidate: 300 })();

export const cachedCategories = unstable_cache(() => listCategoriesWithCounts(), ["categories"], { tags: ["catalog"], revalidate: 300 });

/** Call after any admin mutation so public pages reflect the change immediately. */
export function revalidateContent(kind: "settings" | "catalog" | "blog" | "all" = "all") {
  try {
    if (kind === "settings" || kind === "all") revalidateTag("settings");
    if (kind === "catalog" || kind === "all") revalidateTag("catalog");
    revalidatePath("/", "layout");
  } catch {
    /* outside a Next request (tests) */
  }
}
