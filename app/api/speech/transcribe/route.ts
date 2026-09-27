import { NextRequest, NextResponse } from "next/server";
import { TranscribeRequestSchema } from "@/schemas";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimitWithIdentifier, rateLimitResponse, clientIdentifier } from "@/lib/rateLimit";
import { getSpeechProvider, getProviderStatus } from "@/lib/config/providers";
import { recordUsage, checkUsageQuota } from "@/lib/usage";
import { toBase64Audio, estimateAudioSecondsFromBase64 } from "@/lib/audioUtils";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/speech/transcribe
 * Authenticate -> Validate -> Rate limit -> Quota -> Real provider call ->
 * Return transcript -> Record usage. Audio is never persisted or logged.
 */
export async function POST(req: NextRequest) {
  const ctx = createRequestContext();

  try {
    const user = await getSessionUser(req);
    const identifier = user?.id ?? clientIdentifier(req);
    const rateLimit = checkRateLimitWithIdentifier(identifier, { limit: 20, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, service: "STT", status: "RATE_LIMITED" });
      return rateLimitResponse(rateLimit.reset);
    }

    const raw = await req.json().catch(() => null);
    const validation = TranscribeRequestSchema.safeParse(raw);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: validation.error.flatten(), code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }
    const { audioData = "", languageHint } = validation.data;

    const status = await getProviderStatus("SPEECH");
    if (status.mode === "live" && !user) {
      logRequest({ requestId: ctx.requestId, provider: status.provider, service: "STT", status: "AUTH_REQUIRED" });
      return NextResponse.json(
        { error: "Sign in to use live speech recognition.", code: "AUTH_REQUIRED", provider: status.provider },
        { status: 401 }
      );
    }

    const quota = await checkUsageQuota(user?.id ?? null, "STT");
    if (!quota.allowed) {
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "STT", status: "RATE_LIMITED", errorCode: "QUOTA_EXCEEDED" });
      return NextResponse.json(
        { error: "Daily speech recognition quota exceeded.", code: "QUOTA_EXCEEDED", used: quota.used, limit: quota.limit, unit: quota.unit },
        { status: 429 }
      );
    }

    const audioSeconds = estimateAudioSecondsFromBase64(toBase64Audio(audioData));

    const provider = await getSpeechProvider();
    let result;
    try {
      result = await provider.transcribe(audioData, languageHint);
    } catch (err) {
      const errorCode = safeErrorCode(err);
      await recordUsage({
        userId: user?.id ?? null,
        provider: status.provider,
        service: "STT",
        audioSeconds,
        status: "ERROR",
        errorCode,
        latencyMs: Date.now() - ctx.startedAt,
      });
      logRequest({ requestId: ctx.requestId, userId: user?.id, provider: status.provider, service: "STT", status: "ERROR", errorCode });
      return NextResponse.json(
        {
          error: "Speech recognition service is temporarily unavailable.",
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
      service: "STT",
      audioSeconds: result.durationSec ?? audioSeconds,
      latencyMs: result.latencyMs,
      status: "SUCCESS",
    });
    logRequest({
      requestId: ctx.requestId,
      userId: user?.id,
      provider: status.provider,
      service: "STT",
      status: "SUCCESS",
      latency: result.latencyMs,
    });

    return NextResponse.json({
      success: true,
      text: result.text,
      detectedLanguage: result.detectedLanguage,
      confidence: result.confidence,
      durationSec: result.durationSec,
      latencyMs: result.latencyMs,
      provider: result.provider,
      mode: status.mode === "live" ? "PRODUCTION" : "DEMO_MODE",
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "STT", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { error: "Speech recognition service is temporarily unavailable.", code: "PROVIDER_UNAVAILABLE", retryable: true },
      { status: 500 }
    );
  }
}


