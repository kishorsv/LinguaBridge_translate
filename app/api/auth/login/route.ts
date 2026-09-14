export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { verifyPassword, signToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: "Email and password required." }, { status: 400 });
  const db = readDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || user.isActive === false) return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  if (!(await verifyPassword(String(password), user.passwordHash))) return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  const res = NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  res.cookies.set(SESSION_COOKIE, signToken(user), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
