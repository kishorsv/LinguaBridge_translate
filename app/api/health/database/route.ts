import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health/database
 * Returns {"status":"operational"} ONLY when a real `SELECT 1` roundtrip
 * against the configured database succeeds. Never hard-coded.
 */
export async function GET() {
  const ctx = createRequestContext();
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - started;
    logRequest({ requestId: ctx.requestId, service: "DATABASE", status: "SUCCESS", latency: latencyMs });
    return NextResponse.json({
      status: "operational",
      service: "database",
      latencyMs,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const latencyMs = Date.now() - started;
    logRequest({ requestId: ctx.requestId, service: "DATABASE", status: "ERROR", errorCode: safeErrorCode(err), latency: latencyMs });
    return NextResponse.json(
      {
        status: "unavailable",
        service: "database",
        errorCode: safeErrorCode(err),
        latencyMs,
        checkedAt: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
