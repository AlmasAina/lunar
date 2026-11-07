import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getAdmin } from "@/server/auth/guard";

/** Enable preview of unpublished content for signed-in admins, then open the page. */
export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const sp = new URL(req.url).searchParams;
  const type = sp.get("type");
  const slug = (sp.get("slug") || "").replace(/[^a-z0-9-]/g, "");
  if (sp.get("disable") === "1") {
    (await draftMode()).disable();
    redirect(type === "blog" ? `/blogs/${slug}` : `/products/${slug}`);
  }
  (await draftMode()).enable();
  redirect(type === "blog" ? `/blogs/${slug}` : `/products/${slug}`);
}
