import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/server/auth/session";

type Pair = { fromPath: string; toPath: string; statusCode: number };
let redirectCache: { at: number; map: Map<string, Pair> } | null = null;

async function getRedirects(origin: string): Promise<Map<string, Pair>> {
  if (redirectCache && Date.now() - redirectCache.at < 30_000) return redirectCache.map;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1500);
    const res = await fetch(`${origin}/api/redirects`, { signal: ctrl.signal, headers: { "x-internal": "1" } });
    clearTimeout(t);
    if (res.ok) {
      const pairs = (await res.json()) as Pair[];
      redirectCache = { at: Date.now(), map: new Map(pairs.map((p) => [p.fromPath, p])) };
    }
  } catch {
    /* fail open — pages also check redirects on 404 */
  }
  return redirectCache?.map ?? new Map();
}

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1) Canonical host: www.janlunarindustries.com -> janlunarindustries.com
  const canonical = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;
  const host = req.headers.get("host") || "";
  if (canonical && host === `www.${canonical.host}`) {
    const url = new URL(req.nextUrl.pathname + req.nextUrl.search, canonical.origin);
    return NextResponse.redirect(url, 301);
  }

  // 2) CSRF: reject cross-site state-changing API requests
  if (pathname.startsWith("/api/") && MUTATING.has(req.method)) {
    const origin = req.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
      } catch {
        return NextResponse.json({ error: "Bad origin" }, { status: 403 });
      }
    }
  }

  // 3) Admin protection
  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");
  if (isAdminPage || isAdminApi) {
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      if (isAdminApi) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  // 4) Managed 301 redirects for changed product/blog URLs and custom redirects
  if (!pathname.startsWith("/api") && !pathname.startsWith("/_next") && !pathname.startsWith("/media")) {
    const map = await getRedirects(req.nextUrl.origin);
    const hit = map.get(pathname.replace(/\/+$/, "") || "/");
    if (hit) {
      const target = /^https?:\/\//.test(hit.toPath) ? hit.toPath : new URL(hit.toPath, req.nextUrl.origin).toString();
      return NextResponse.redirect(target, hit.statusCode === 302 ? 302 : 301);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|robots.txt|sitemap.xml).*)"],
};
