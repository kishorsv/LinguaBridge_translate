import { NextResponse } from "next/server";
import { checkServiceHealth } from "@/lib/config/providers";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health/speech
 * "operational" is returned ONLY when the configured speech provider's real
 * health check succeeds. Demo mode (no credentials) reports "demo_mode";
 * a configured provider that fails its probe returns HTTP 503.
 */
export async function GET() {
  const ctx = createRequestContext();
  const result = await checkServiceHealth("SPEECH");

  logRequest({
    requestId: ctx.requestId,
    provider: result.provider,
    service: "SPEECH",
    status: result.ok ? "SUCCESS" : "ERROR",
    errorCode: result.errorCode,
    latency: result.latencyMs,
  });

  const body: Record<string, unknown> = {
    status: result.status,
    service: "speech",
    provider: result.provider,
    mode: result.mode,
    latencyMs: result.latencyMs,
    checkedAt: new Date().toISOString(),
  };
  if (result.status === "demo_mode") {
    body.message = "Live speech provider is not configured. Running in Demo Mode.";
  }
  if (result.errorCode) {
    body.errorCode = result.errorCode;
  }

  return NextResponse.json(body, { status: result.status === "unavailable" ? 503 : 200 });
}
