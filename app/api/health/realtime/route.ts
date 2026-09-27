import { NextResponse } from "next/server";
import { verifyRealtimeChannel, activeStreamCount } from "@/lib/realtime";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health/realtime
 * REAL check: publishes a probe event through the realtime bus and waits for
 * its delivery via an actual subscription (end-to-end channel roundtrip).
 */
export async function GET() {
  const ctx = createRequestContext();
  const started = Date.now();

  const latency = await verifyRealtimeChannel(2_000);

  if (latency === null) {
    logRequest({ requestId: ctx.requestId, service: "REALTIME", status: "ERROR", errorCode: "REALTIME_CHANNEL_FAILED" });
    return NextResponse.json(
      {
        status: "unavailable",
        service: "realtime",
        transport: "sse",
        errorCode: "REALTIME_CHANNEL_FAILED",
        checkedAt: new Date().toISOString(),
      },
      { status: 503 }
    );
  }

  logRequest({ requestId: ctx.requestId, service: "REALTIME", status: "SUCCESS", latency });
  return NextResponse.json({
    status: "operational",
    service: "realtime",
    transport: "sse",
    roundtripLatencyMs: latency,
    totalLatencyMs: Date.now() - started,
    activeStreams: activeStreamCount(),
    serverTime: new Date().toISOString(),
    checkedAt: new Date().toISOString(),
  });
}
