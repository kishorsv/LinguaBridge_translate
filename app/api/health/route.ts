import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkServiceHealth } from "@/lib/config/providers";
import { verifyRealtimeChannel } from "@/lib/realtime";
import { safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health — aggregate of every real subsystem check.
 * "operational" is returned ONLY when the database, realtime channel and all
 * LIVE-configured provider checks actually succeed. When no live providers are
 * configured the platform reports "demo_mode". Any configured-provider failure
 * yields HTTP 503 "degraded". Nothing here is hard-coded.
 */
export async function GET() {
  const started = Date.now();

  const [dbResult, speech, translation, tts, realtimeLatency] = await Promise.all([
    prisma
      .$queryRaw`SELECT 1`
      .then(() => ({ ok: true, errorCode: null as string | null }))
      .catch((err: unknown) => ({ ok: false, errorCode: safeErrorCode(err) })),
    checkServiceHealth("SPEECH"),
    checkServiceHealth("TRANSLATION"),
    checkServiceHealth("TTS"),
    verifyRealtimeChannel(2_000),
  ]);

  const database = { status: dbResult.ok ? "operational" : "unavailable", errorCode: dbResult.errorCode };
  const realtime = {
    status: realtimeLatency !== null ? "operational" : "unavailable",
    transport: "sse",
    roundtripLatencyMs: realtimeLatency,
  };

  const providerResults = [speech, translation, tts];
  const liveFailures = providerResults.filter((r) => r.mode === "live" && !r.ok);
  const allDemo = providerResults.every((r) => r.mode === "demo");
  const coreOk = dbResult.ok && realtimeLatency !== null;

  let status: "operational" | "demo_mode" | "degraded";
  if (liveFailures.length > 0 || !coreOk) {
    status = "degraded";
  } else if (allDemo) {
    status = "demo_mode";
  } else {
    status = "operational";
  }

  return NextResponse.json(
    {
      status,
      services: {
        database,
        speech: { status: speech.status, provider: speech.provider, mode: speech.mode, latencyMs: speech.latencyMs },
        translation: { status: translation.status, provider: translation.provider, mode: translation.mode, latencyMs: translation.latencyMs },
        tts: { status: tts.status, provider: tts.provider, mode: tts.mode, latencyMs: tts.latencyMs },
        realtime,
      },
      totalCheckLatencyMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
    },
    { status: status === "degraded" ? 503 : 200 }
  );
}
