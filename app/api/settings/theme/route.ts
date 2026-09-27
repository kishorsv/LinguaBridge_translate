import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isThemeName, isThemeMode } from "@/config/theme";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * PATCH /api/settings/theme — persists appearance preferences for the signed-in
 * user (UserPreference.theme / themeMode / reducedMotion). Guests get a 200
 * no-op so the client can rely on localStorage alone.
 */
export async function PATCH(req: NextRequest) {
  const ctx = createRequestContext();

  try {
    const body = (await req.json()) as {
      theme?: unknown;
      themeMode?: unknown;
      reducedMotion?: unknown;
    };

    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: true, persisted: false, reason: "guest" });
    }

    const data: { theme?: string; themeMode?: string; reducedMotion?: boolean } = {};
    if (isThemeName(body.theme)) data.theme = body.theme;
    if (isThemeMode(body.themeMode)) data.themeMode = body.themeMode;
    if (typeof body.reducedMotion === "boolean") data.reducedMotion = body.reducedMotion;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No valid preference fields provided.", code: "VALIDATION_ERROR" }, { status: 400 });
    }

    await prisma.userPreference.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });

    logRequest({ requestId: ctx.requestId, userId: user.id, service: "SETTINGS", status: "SUCCESS", detail: "theme_updated" });
    return NextResponse.json({ success: true, persisted: true, preferences: data });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "SETTINGS", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json({ error: "Could not save preferences.", code: "UPDATE_FAILED" }, { status: 500 });
  }
}
