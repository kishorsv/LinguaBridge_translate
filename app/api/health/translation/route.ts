import { NextResponse } from "next/server";
import { checkServiceHealth } from "@/lib/config/providers";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health/translation
 * "operational" ONLY when the configured translation provider's real health
 * check succeeds. Demo mode reports "demo_mode"; failures return HTTP 503.
 */
export async function GET() {
  const ctx = createRequestContext();
  const result = await checkServiceHealth("TRANSLATION");

  logRequest({
    requestId: ctx.requestId,
    provider: result.provider,
    service: "TRANSLATION",
    status: result.ok ? "SUCCESS" : "ERROR",
    errorCode: result.errorCode,
    latency: result.latencyMs,
  });

  const body: Record<string, unknown> = {
    status: result.status,
    service: "translation",
    provider: result.provider,
    mode: result.mode,
    latencyMs: result.latencyMs,
    checkedAt: new Date().toISOString(),
  };
  if (result.status === "demo_mode") {
    body.message = "Live translation provider is not configured. Running in Demo Mode.";
  }
  if (result.errorCode) {
    body.errorCode = result.errorCode;
  }

  return NextResponse.json(body, { status: result.status === "unavailable" ? 503 : 200 });
}
