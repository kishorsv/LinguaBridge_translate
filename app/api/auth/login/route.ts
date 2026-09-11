import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEMO_EMAIL: Record<"ADMIN" | "USER", string> = {
  ADMIN: "admin@linguabridge.ai",
  USER: "kishor@linguabridge.ai",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 512;

/**
 * POST /api/auth/login
 * Demo sign-in: resolves a known demo user (or provisions one when the database
 * was re-initialized) and issues the lb_session cookie.
 *
 * This route is marked `runtime = "nodejs"` + `dynamic = "force-dynamic"` so
 * `next build` never evaluates it (or touches the database) while collecting
 * page data — which previously failed the Vercel build with
 * "Failed to collect page data for /api/auth/login".
 */
export async function POST(req: NextRequest) {
  const ctx = createRequestContext();

  let body: { email?: unknown; password?: unknown; demoRole?: unknown };
  try {
    body = await req.json();
  } catch {
    logRequest({ requestId: ctx.requestId, service: "AUTH", status: "ERROR", errorCode: "INVALID_JSON" });
    return NextResponse.json({ error: "Invalid JSON body.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const demoRole =
    typeof body.demoRole === "string" && (body.demoRole === "ADMIN" || body.demoRole === "USER")
      ? body.demoRole
      : null;
  const rawEmail = demoRole ? DEMO_EMAIL[demoRole] : typeof body.email === "string" ? body.email.trim() : "";

  // Input validation — never trust the request body.
  if (!rawEmail) {
    logRequest({ requestId: ctx.requestId, service: "AUTH", status: "ERROR", errorCode: "MISSING_EMAIL" });
    return NextResponse.json({ error: "Email is required.", code: "VALIDATION_ERROR" }, { status: 400 });
  }
  if (rawEmail.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(rawEmail)) {
    logRequest({ requestId: ctx.requestId, service: "AUTH", status: "ERROR", errorCode: "INVALID_EMAIL" });
    return NextResponse.json({ error: "A valid email is required.", code: "VALIDATION_ERROR" }, { status: 400 });
  }
  if (typeof body.password === "string" && body.password.length > MAX_PASSWORD_LENGTH) {
    logRequest({ requestId: ctx.requestId, service: "AUTH", status: "ERROR", errorCode: "PASSWORD_TOO_LONG" });
    return NextResponse.json({ error: "Password is too long.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  try {
    const prisma = getPrisma();
    const targetEmail = demoRole ? DEMO_EMAIL[demoRole] : rawEmail;

    let user = await prisma.user.findUnique({
      where: { email: targetEmail },
      include: {
        profile: true,
        preferences: true,
        subscription: true,
      },
    });

    if (!user) {
      // Fallback — provision the demo user if the DB was re-initialized.
      user = await prisma.user.create({
        data: {
          name: demoRole === "ADMIN" ? "Admin Operator" : "Kishor S V",
          email: targetEmail,
          role: demoRole === "ADMIN" ? "ADMIN" : "USER",
          profile: {
            create: {
              nativeLanguage: "kn",
              targetLanguage: "en",
              jobTitle: "Software Engineer",
              company: "NextGen AI Labs",
            },
          },
        },
        include: {
          profile: true,
          preferences: true,
          subscription: true,
        },
      });
    }

    logRequest({ requestId: ctx.requestId, userId: user.id, service: "AUTH", status: "SUCCESS", detail: "login" });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        subscription: user.subscription,
      },
    });

    // Session cookie. httpOnly is safe: it is only ever read server-side
    // (middleware + /api/auth/me), never by client-side JS.
    response.cookies.set("lb_session", JSON.stringify({ id: user.id, role: user.role, email: user.email }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (err) {
    // Never echo internal error details back to the client.
    logRequest({ requestId: ctx.requestId, service: "AUTH", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { error: "Could not sign in right now. Please try again.", code: "DATABASE_ERROR" },
      { status: 500 }
    );
  }
}

