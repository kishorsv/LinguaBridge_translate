export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import crypto from "crypto";
import { readDB, writeDB, nowISO } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { notifyUser } from "@/lib/gamify";

/**
 * Consume a password-reset token and set a new password.
 * Single-use: the token is marked used and every other outstanding link for
 * that account is invalidated, so a leaked second link can never be replayed.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = String(body?.token || "").trim();
  const password = String(body?.password || "");

  if (!token) {
    return NextResponse.json({ error: "Reset link is invalid or has expired." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const db = readDB();
  const list = Array.isArray(db.passwordResets) ? db.passwordResets : [];
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const entry = list.find(
    (r: any) => r.tokenHash === tokenHash && !r.usedAt && new Date(r.expiresAt).getTime() > Date.now()
  );
  if (!entry) {
    return NextResponse.json({ error: "Reset link is invalid or has expired." }, { status: 400 });
  }

  const user = db.users.find((u: any) => u.id === entry.userId);
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 400 });
  }

  const usedAt = nowISO();
  user.passwordHash = await hashPassword(password);
  entry.usedAt = usedAt;
  for (const other of list) {
    if (other.userId === user.id && other.id !== entry.id && !other.usedAt) other.usedAt = usedAt;
  }

  writeDB(db);

  try {
    notifyUser(
      user.id,
      "Password updated",
      "Your community password was changed. If this wasn't you, contact the community team immediately."
    );
  } catch {
    /* notification is best-effort */
  }

  return NextResponse.json({ ok: true });
}
