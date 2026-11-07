import { NextResponse } from "next/server";
import { listRedirectPairs } from "@/server/services/redirects";

export const dynamic = "force-dynamic";

/** Public list of URL redirects (used by middleware to issue 301s). Contains only public paths. */
export async function GET() {
  const pairs = await listRedirectPairs();
  return NextResponse.json(pairs, { headers: { "Cache-Control": "public, max-age=30" } });
}
