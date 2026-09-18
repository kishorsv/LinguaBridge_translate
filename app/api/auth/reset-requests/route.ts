export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getSession, isAdminRole } from "@/lib/auth";

/**
 * Admin-only view of outstanding password-reset links.
 *
 * This is the delivery path for communities that have not connected an email
 * service: the admin copies the single-use link and hands it to the student.
 * Tokens are 30-minute, single-use, and invalidated on successful reset.
 */
export async function GET() {
  const session = getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDB();
  const now = Date.now();
  const requests = (Array.isArray(db.passwordResets) ? db.passwordResets : [])
    .filter((r: any) => !r.usedAt && new Date(r.expiresAt).getTime() > now)
    .sort((a: any, b: any) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((r: any) => ({
      id: r.id,
      email: r.email,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
      link: `/reset-password?token=${r.token}`,
    }));

  return NextResponse.json({ requests });
}
