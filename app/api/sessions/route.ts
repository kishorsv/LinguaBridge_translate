import { NextRequest, NextResponse } from "next/server";
import { CreateSessionSchema } from "@/schemas";
import { checkRateLimitWithIdentifier, rateLimitResponse, clientIdentifier } from "@/lib/rateLimit";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ctx = createRequestContext();

  const user = await getSessionUser(req);
  const identifier = user?.id ?? clientIdentifier(req);
  const rateLimit = checkRateLimitWithIdentifier(identifier, { limit: 30, windowMs: 60000 });
  if (!rateLimit.allowed) {
    logRequest({ requestId: ctx.requestId, userId: user?.id, service: "SESSIONS", status: "RATE_LIMITED" });
    return rateLimitResponse(rateLimit.reset);
  }

  try {
    const rawBody = await req.json();
    const validation = CreateSessionSchema.safeParse(rawBody);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid session configuration",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { sourceLanguage, targetLanguage, mode, title } = validation.data;

    let sessionUser = user
      ? await prisma.user.findUnique({ where: { id: user.id } })
      : await prisma.user.findFirst({
          where: { role: "USER" },
        });

    if (!sessionUser) {
      sessionUser = await prisma.user.create({
        data: {
          name: "Kishor S V",
          email: "kishor@linguabridge.ai",
          role: "USER",
        },
      });
    }

    const session = await prisma.translationSession.create({
      data: {
        userId: sessionUser.id,
        title: title || `${mode} Session (${sourceLanguage.toUpperCase()} ⇄ ${targetLanguage.toUpperCase()})`,
        sourceLang: sourceLanguage,
        targetLang: targetLanguage,
        sessionType: mode,
        status: "ACTIVE",
        durationSec: 0,
        wordsCount: 0,
        latencyAvgMs: 380,
      },
    });

    logRequest({ requestId: ctx.requestId, userId: sessionUser.id, service: "SESSIONS", status: "SUCCESS" });

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      userId: session.userId,
      sourceLanguage: session.sourceLang,
      targetLanguage: session.targetLang,
      mode: session.sessionType,
      status: session.status,
      createdAt: session.createdAt,
    });
  } catch (error: unknown) {
    logRequest({ requestId: ctx.requestId, userId: user?.id, service: "SESSIONS", status: "ERROR", errorCode: safeErrorCode(error) });
    return NextResponse.json(
      { error: "Failed to initialize session", code: "DATABASE_ERROR" },
      { status: 500 }
    );
  }
}

