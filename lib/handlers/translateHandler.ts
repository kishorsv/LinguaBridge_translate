import { NextRequest, NextResponse } from "next/server";
import { TranslateRequestSchema } from "../../schemas/index.ts";
import { getSessionUser } from "../auth.ts";
import { checkRateLimitWithIdentifier, rateLimitResponse, clientIdentifier } from "../rateLimit.ts";
import { getTranslationProvider, getProviderStatus } from "../config/providers.ts";
import { recordUsage, checkUsageQuota } from "../usage.ts";
import { createRequestContext, logRequest, safeErrorCode } from "../logger.ts";

/**
 * Canonical translation pipeline (POST /api/translation/translate):
 *
 *   Authenticate user -> Validate request -> Check usage limit -> Load
 *   provider -> Call real translation API -> Return translation -> Record usage
 *
 * On provider failure the client receives "Translation service is temporarily
 * unavailable." — fake translations are NEVER silently returned.
 */

interface RawBody {
  text?: unknown;
  sourceLanguage?: unknown;
  sourceLang?: unknown;
  targetLanguage?: unknown;
  targetLang?: unknown;
}

function normalizeBody(raw: unknown): {
  text?: unknown;
  sourceLanguage?: unknown;
  targetLanguage?: unknown;
} | null {
  if (!raw || typeof raw !== "object") return null;
  const body = raw as RawBody;
  return {
    text: body.text,
    sourceLanguage: (body.sourceLanguage ?? body.sourceLang) as unknown,
    targetLanguage: (body.targetLanguage ?? body.targetLang) as unknown,
  };
}

export async function handleTranslate(req: NextRequest): Promise<NextResponse> {
  const ctx = createRequestContext();

  try {
    // 1. Authenticate (session cookie) — live mode REQUIRES a signed-in user.
    const user = await getSessionUser(req);

    // 2. Rate limit per user (or per client IP for anonymous demo usage).
    const identifier = user?.id ?? clientIdentifier(req);
    const rateLimit = checkRateLimitWithIdentifier(identifier, { limit: 30, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, service: "TRANSLATION", status: "RATE_LIMITED" });
      return rateLimitResponse(rateLimit.reset);
    }

    // 3. Validate request payload with Zod.
    const raw = await req.json().catch(() => null);
    const validation = TranslateRequestSchema.safeParse(normalizeBody(raw));
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: validation.error.flatten(), code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }
    const { text, sourceLanguage, targetLanguage } = validation.data;

    // 4. Resolve configured provider.
    const status = await getProviderStatus("TRANSLATION");

    if (status.mode === "live" && !user) {
      logRequest({ requestId: ctx.requestId, provider: status.provider, service: "TRANSLATION", status: "AUTH_REQUIRED" });
      return NextResponse.json(
        { error: "Sign in to use live translation.", code: "AUTH_REQUIRED", provider: status.provider },
        { status: 401 }
      );
    }

    // 5. Check daily usage quota.
    const quota = await checkUsageQuota(user?.id ?? null, "TRANSLATION");
    if (!quota.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "TRANSLATION", status: "RATE_LIMITED", errorCode: "QUOTA_EXCEEDED" });
      return NextResponse.json(
        {
          error: "Daily translation quota exceeded. Please try again tomorrow.",
          code: "QUOTA_EXCEEDED",
          used: quota.used,
          limit: quota.limit,
          unit: quota.unit,
        },
        { status: 429 }
      );
    }

    // 6. Load provider and call the real translation API.
    const provider = await getTranslationProvider();
    let result;
    try {
      result = await provider.translate(text, sourceLanguage, targetLanguage);
    } catch (err) {
      const errorCode = safeErrorCode(err);
      await recordUsage({
        userId: user?.id ?? null,
        provider: status.provider,
        service: "TRANSLATION",
        characters: text.length,
        status: "ERROR",
        errorCode,
        latencyMs: Date.now() - ctx.startedAt,
      });
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "TRANSLATION", status: "ERROR", errorCode });
      return NextResponse.json(
        {
          error: "Translation service is temporarily unavailable.",
          code: "PROVIDER_UNAVAILABLE",
          retryable: true,
          provider: status.provider,
        },
        { status: 503 }
      );
    }

    // 7. Record usage.
    await recordUsage({
      userId: user?.id ?? null,
      provider: status.provider,
      service: "TRANSLATION",
      characters: text.length,
      latencyMs: result.latencyMs,
      status: "SUCCESS",
    });

    // 8. Structured log (no keys, no transcript content).
    logRequest({
      requestId: ctx.requestId,
      userId: user?.id,
      provider: status.provider,
      service: "TRANSLATION",
      status: "SUCCESS",
      latency: result.latencyMs,
    });

    // 9. Return translation.
    return NextResponse.json({
      success: true,
      translation: result.translatedText,
      translatedText: result.translatedText,
      sourceLanguage: result.sourceLang,
      targetLanguage: result.targetLang,
      detectedSourceLang: result.detectedSourceLang,
      confidence: result.confidence,
      latencyMs: result.latencyMs,
      provider: result.provider,
      mode: status.mode === "live" ? "PRODUCTION" : "DEMO_MODE",
      demoNotice:
        status.mode === "live"
          ? null
          : "Demo Mode — Live AI translation is disabled because API credentials are not configured.",
      disclaimer: "LinguaBridge translates your speech. It does not generate or impersonate your answers.",
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "TRANSLATION", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      {
        error: "Translation service is temporarily unavailable.",
        code: "PROVIDER_UNAVAILABLE",
        retryable: true,
      },
      { status: 500 }
    );
  }
}
