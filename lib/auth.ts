import { NextRequest } from "next/server";
import { prisma } from "./prisma";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Safely parses the lb_session cookie value. Next.js stores the value
 * URL-encoded (e.g. %7B%22id%22...%7D), so decoding is attempted when direct
 * JSON parsing fails. Returns null for malformed/missing sessions.
 */
export function parseSessionCookie(
  raw: string | undefined
): { id?: string; email?: string; role?: string } | null {
  if (!raw) return null;

  const candidates: string[] = [raw];
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded !== raw) candidates.push(decoded);
  } catch {
    // raw was not URL-encoded — candidates[0] still applies
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as { id?: string; email?: string; role?: string };
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

/**
 * Resolves the authenticated user from the lb_session cookie.
 * Returns null for anonymous (guest/demo) visitors — never throws.
 */
export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  const raw = req.cookies.get("lb_session")?.value;
  if (!raw) return null;

  try {
    const parsed = parseSessionCookie(raw);
    if (!parsed?.email) return null;

    const user = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true, name: true, email: true, role: true },
    });
    return user ?? null;
  } catch {
    return null;
  }
}

export function isAdminUser(user: SessionUser | null): boolean {
  return user?.role === "ADMIN";
}
