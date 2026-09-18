export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import crypto from "crypto";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";

/** Single-use, 30-minute window — long enough to act, short enough to be safe. */
const TTL_MS = 30 * 60 * 1000;

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/**
 * Request a password reset.
 *
 * SECURITY: the response is intentionally identical whether or not the email is
 * registered, so the endpoint can never be used to enumerate accounts.
 *
 * Delivery:
 *  • If PASSWORD_RESET_WEBHOOK_URL is configured, the single-use link is POSTed
 *    there (point it at any free mailer/webhook you control).
 *  • Otherwise the link is held in the DB and an admin copies it from
 *    Admin → Security (single-use, 30 min expiry, admin-only endpoint).
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const addr = String(body?.email || "").trim().toLowerCase();

    if (addr && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) {
      const db = readDB();
      db.passwordResets = Array.isArray(db.passwordResets) ? db.passwordResets : [];

      const now = Date.now();
      // Housekeeping: drop anything already used or expired.
      db.passwordResets = db.passwordResets.filter(
        (r: any) => !r.usedAt && new Date(r.expiresAt).getTime() > now
      );

      const user = db.users.find(
        (u: any) => String(u.email).toLowerCase() === addr && u.isActive !== false
      );

      if (user) {
        const token = crypto.randomBytes(32).toString("hex");
        db.passwordResets.push({
          id: uid("rst"),
          userId: user.id,
          email: user.email,
          token,
          tokenHash: sha256(token),
          expiresAt: new Date(now + TTL_MS).toISOString(),
          usedAt: null,
          createdAt: nowISO(),
        });

        const hook = process.env.PASSWORD_RESET_WEBHOOK_URL;
        if (hook) {
          const link = `${new URL(req.url).origin}/reset-password?token=${token}`;
          fetch(hook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email, resetUrl: link }),
          }).catch(() => {
            /* delivery is best-effort; the admin console path still works */
          });
        }
      }

      writeDB(db);
    }
  } catch {
    /* swallow — never leak whether an account exists */
  }

  return NextResponse.json({
    ok: true,
    message:
      "If that email is registered, a reset link is on its way. If no email service is configured yet, the community team can share your single-use link from the admin console.",
  });
}
