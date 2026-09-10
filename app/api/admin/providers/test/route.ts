import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, isAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkServiceHealth, type ServiceType } from "@/lib/config/providers";
import { verifyRealtimeChannel } from "@/lib/realtime";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVICE_LABELS: Record<string, string> = {
  SPEECH: "Speech provider",
  TRANSLATION: "Translation provider",
  TTS: "TTS provider",
  DATABASE: "Database",
  REALTIME: "Realtime channel",
};

/**
 * POST /api/admin/providers/test — "Test Connection" backend.
 * Body: { service: "SPEECH" | "TRANSLATION" | "TTS" | "DATABASE" | "REALTIME" }
 *
 * Performs a REAL connectivity check against the configured provider.
 * NEVER returns (or logs) API keys, tokens, credentials, or stack traces —
 * only a boolean result, a safe display message, and an error code.
 */
export async function POST(req: NextRequest) {
  const ctx = createRequestContext();
  const user = await getSessionUser(req);
  if (!isAdminUser(user)) {
    return NextResponse.json({ error: "Admin access required.", code: "FORBIDDEN" }, { status: 403 });
  }

  let service: string;
  try {
    const body = (await req.json()) as { service?: string };
    service = body.service ?? "";
  } catch {
    return NextResponse.json({ error: "Invalid request body.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const label = SERVICE_LABELS[service];
  if (!label) {
    return NextResponse.json({ error: "Unknown service.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const started = Date.now();

  try {
    if (service === "DATABASE") {
      await prisma.$queryRaw`SELECT 1`;
      logRequest({ requestId: ctx.requestId, userId: user!.id, service: "DATABASE", status: "SUCCESS", latency: Date.now() - started });
      return NextResponse.json({ success: true, message: `${label} connected successfully.`, latencyMs: Date.now() - started });
    }

    if (service === "REALTIME") {
      const latency = await verifyRealtimeChannel(2_000);
      if (latency === null) {
        logRequest({ requestId: ctx.requestId, userId: user!.id, service: "REALTIME", status: "ERROR", errorCode: "REALTIME_CHANNEL_FAILED" });
        return NextResponse.json({ success: false, message: `Unable to connect to ${label.toLowerCase()}.`, code: "REALTIME_CHANNEL_FAILED" }, { status: 200 });
      }
      logRequest({ requestId: ctx.requestId, userId: user!.id, service: "REALTIME", status: "SUCCESS", latency });
      return NextResponse.json({ success: true, message: `${label} connected successfully.`, latencyMs: latency });
    }

    // SPEECH | TRANSLATION | TTS
    const result = await checkServiceHealth(service as ServiceType);

    if (result.mode === "demo") {
      logRequest({ requestId: ctx.requestId, userId: user!.id, provider: result.provider, service, status: "NOT_CONFIGURED", errorCode: "PROVIDER_NOT_CONFIGURED" });
      return NextResponse.json({
        success: false,
        message: `${label} is not configured. Add the required environment variables and restart, then run the test again.`,
        code: "PROVIDER_NOT_CONFIGURED",
        provider: result.provider,
      });
    }

    if (result.ok) {
      logRequest({ requestId: ctx.requestId, userId: user!.id, provider: result.provider, service, status: "SUCCESS", latency: result.latencyMs });
      return NextResponse.json({
        success: true,
        message: `${label} connected successfully.`,
        provider: result.provider,
        latencyMs: result.latencyMs,
      });
    }

    logRequest({ requestId: ctx.requestId, userId: user!.id, provider: result.provider, service, status: "ERROR", errorCode: result.errorCode, latency: result.latencyMs });
    return NextResponse.json({
      success: false,
      message: `Unable to connect to ${label.toLowerCase()}.`,
      code: result.errorCode ?? "PROVIDER_CALL_FAILED",
      provider: result.provider,
      latencyMs: result.latencyMs,
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, userId: user!.id, service, status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json({
      success: false,
      message: `Unable to connect to ${label.toLowerCase()}.`,
      code: "PROVIDER_CALL_FAILED",
    });
  }
}
