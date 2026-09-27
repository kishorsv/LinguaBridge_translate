import { NextResponse } from "next/server";
import { checkServiceHealth } from "@/lib/config/providers";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health/tts
 * "operational" ONLY when the configured TTS provider's real health check
 * succeeds. Demo mode reports "demo_mode"; failures return HTTP 503.
 */
export async function GET() {
  const ctx = createRequestContext();
  const result = await checkServiceHealth("TTS");

  logRequest({
    requestId: ctx.requestId,
    provider: result.provider,
    service: "TTS",
    status: result.ok ? "SUCCESS" : "ERROR",
    errorCode: result.errorCode,
    latency: result.latencyMs,
  });

  const body: Record<string, unknown> = {
    status: result.status,
    service: "tts",
    provider: result.provider,
    mode: result.mode,
    latencyMs: result.latencyMs,
    checkedAt: new Date().toISOString(),
  };
  if (result.status === "demo_mode") {
    body.message = "Live text-to-speech provider is not configured. Running in Demo Mode.";
  }
  if (result.errorCode) {
    body.errorCode = result.errorCode;
  }

  return NextResponse.json(body, { status: result.status === "unavailable" ? 503 : 200 });
}
