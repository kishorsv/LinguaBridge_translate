export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

/**
 * Logout — clears the httpOnly session cookie.
 * The JWT itself becomes unusable because the browser no longer holds it;
 * a stateless token cannot be revoked server-side, so a short maxAge (7d)
 * plus cookie clearing is the standard trade-off for this stack.
 */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
