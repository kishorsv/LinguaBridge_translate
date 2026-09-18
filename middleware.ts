import { NextResponse, type NextRequest } from "next/server";

/**
 * First-line page guard.
 *
 * IMPORTANT: this is deliberately a cookie-PRESENCE check only. Middleware runs
 * on the Edge runtime, where bcryptjs/jsonwebtoken (Node-only) cannot load — so
 * importing lib/auth here would break the build. The real authorization
 * boundary is every API route (lib/auth.ts → getSession/isAdminRole plus
 * per-route checks), which is exactly what the spec requires: never rely on
 * frontend route hiding.
 *
 * Cookie name is hardcoded to match lib/auth.ts SESSION_COOKIE ("ts_session").
 */
const COOKIE = "ts_session";

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const guarded =
    p === "/admin" || p.startsWith("/admin/") ||
    p === "/dashboard" || p.startsWith("/dashboard/");

  if (!guarded) return NextResponse.next();
  if (req.cookies.get(COOKIE)?.value) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};

