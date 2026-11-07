import { notFound, permanentRedirect, redirect } from "next/navigation";
import { findRedirect } from "@/server/services/redirects";

export const dynamic = "force-dynamic";

/** Catch-all: honour admin-managed redirects, otherwise render the 404 page. */
export default async function CatchAll({ params }: { params: Promise<{ path: string[] }> }) {
  const path = "/" + (await params).path.map(encodeURIComponent).join("/");
  const r = await findRedirect(decodeURIComponent(path));
  if (r) {
    if (r.statusCode === 302) redirect(r.toPath);
    permanentRedirect(r.toPath);
  }
  notFound();
}
