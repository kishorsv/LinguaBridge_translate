export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { hashPassword, signToken, SESSION_COOKIE } from "@/lib/auth";
import { addPoints, notifyUser } from "@/lib/gamify";

const RATE = new Map<string, { n: number; t: number }>();
function rate(key: string, limit = 20) {
  const w = Date.now() - 60000;
  const cur = RATE.get(key);
  if (!cur || cur.t < w) { RATE.set(key, { n: 1, t: Date.now() }); return true; }
  cur.n++; return cur.n <= limit;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!rate("register:" + ip, 15)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const { name, email, password, department, semester } = await req.json();
  if (!name || !email || !password) return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  if (String(password).length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  const db = readDB();
  if (db.users.some((u: any) => u.email.toLowerCase() === String(email).toLowerCase())) return NextResponse.json({ error: "Email already registered. Please login." }, { status: 409 });
  const user: any = { id: uid("usr"), name: String(name).slice(0, 80), email: String(email).toLowerCase().slice(0, 120), passwordHash: await hashPassword(String(password)), role: db.users.length === 0 ? "SUPER_ADMIN" : "STUDENT", department: String(department || "CSE").slice(0, 60), semester: String(semester || "Sem 1").slice(0, 20), avatar: "", skills: [], bio: "", isActive: true, privacy: { showEmail: false, showStats: true }, createdAt: nowISO() };
  db.users.push(user);
  writeDB(db);
  addPoints(user.id, 10, "Joined the community");
  notifyUser(user.id, "Welcome to TechSprint 🎉", "Your account is ready. Register for your first workshop from Events.");
  const res = NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  res.cookies.set(SESSION_COOKIE, signToken(user), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
