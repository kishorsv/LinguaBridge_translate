export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { currentUser, SESSION_COOKIE } from "@/lib/auth";
export async function GET() {
  const u = currentUser();
  if (!u) return NextResponse.json({ user: null });
  const { passwordHash, ...safe } = u;
  return NextResponse.json({ user: safe });
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
