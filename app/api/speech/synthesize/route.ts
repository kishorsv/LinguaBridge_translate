import { NextRequest, NextResponse } from "next/server";
import { SynthesizeRequestSchema } from "@/schemas";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimitWithIdentifier, rateLimitResponse, clientIdentifier } from "@/lib/rateLimit";
import { getTTSProvider, getProviderStatus } from "@/lib/config/providers";
import { recordUsage, checkUsageQuota } from "@/lib/usage";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/speech/synthesize
 * Authenticate -> Validate -> Rate limit -> Quota -> Real TTS provider call ->
 * Return audio -> Record usage. The provider key never leaves the server.
 */
export async function POST(req: NextRequest) {
  const ctx = createRequestContext();

  try {
    const user = await getSessionUser(req);
    const identifier = user?.id ?? clientIdentifier(req);
    const rateLimit = checkRateLimitWithIdentifier(identifier, { limit: 30, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, service: "TTS", status: "RATE_LIMITED" });
      return rateLimitResponse(rateLimit.reset);
    }

    const raw = await req.json().catch(() => null);
    const validation = SynthesizeRequestSchema.safeParse(raw);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: validation.error.flatten(), code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }
    const { text, language, voice } = validation.data;

    const status = await getProviderStatus("TTS");
    if (status.mode === "live" && !user) {
      logRequest({ requestId: ctx.requestId, provider: status.provider, service: "TTS", status: "AUTH_REQUIRED" });
      return NextResponse.json(
        { error: "Sign in to use live speech synthesis.", code: "AUTH_REQUIRED", provider: status.provider },
        { status: 401 }
      );
    }

    const quota = await checkUsageQuota(user?.id ?? null, "TTS");
    if (!quota.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "TTS", status: "RATE_LIMITED", errorCode: "QUOTA_EXCEEDED" });
      return NextResponse.json(
        { error: "Daily synthesis quota exceeded.", code: "QUOTA_EXCEEDED", used: quota.used, limit: quota.limit, unit: quota.unit },
        { status: 429 }
      );
    }

    const provider = await getTTSProvider();
    let result;
    try {
      result = await provider.synthesize(text, voice ?? "default", language);
    } catch (err) {
      const errorCode = safeErrorCode(err);
      await recordUsage({
        userId: user?.id ?? null,
        provider: status.provider,
        service: "TTS",
        characters: text.length,
        status: "ERROR",
        errorCode,
        latencyMs: Date.now() - ctx.startedAt,
      });
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "TTS", status: "ERROR", errorCode });
      return NextResponse.json(
        {
          error: "Speech synthesis service is temporarily unavailable.",
          code: "PROVIDER_UNAVAILABLE",
          retryable: true,
          provider: status.provider,
        },
        { status: 503 }
      );
    }

    await recordUsage({
      userId: user?.id ?? null,
      provider: status.provider,
      service: "TTS",
      characters: text.length,
      latencyMs: result.latencyMs,
      status: "SUCCESS",
    });
    logRequest({
      requestId: ctx.requestId,
      userId: user?.id,
      provider: status.provider,
      service: "TTS",
      status: "SUCCESS",
      latency: result.latencyMs,
    });

    return NextResponse.json({
      success: true,
      audioBase64: result.audioBase64,
      audioUrl: result.audioUrl,
      format: result.format,
      voiceUsed: result.voiceUsed,
      latencyMs: result.latencyMs,
      provider: result.provider,
      mode: status.mode === "live" ? "PRODUCTION" : "DEMO_MODE",
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "TTS", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { error: "Speech synthesis service is temporarily unavailable.", code: "PROVIDER_UNAVAILABLE", retryable: true },
      { status: 500 }
    );
  }
}


