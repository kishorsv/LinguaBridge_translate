import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, isAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getProviderStatus,
  setRuntimeProvider,
  clearRuntimeProvider,
  type ServiceType,
  type ProviderVendor,
} from "@/lib/config/providers";
import { verifyRealtimeChannel } from "@/lib/realtime";
import { getTodayUsageSummary } from "@/lib/usage";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVICES: ServiceType[] = ["SPEECH", "TRANSLATION", "TTS"];

/**
 * GET /api/admin/providers
 * Real, server-side provider/infrastructure status. Secrets are never
 * included — only masked key previews and missing env-var NAMES.
 */
export async function GET(req: NextRequest) {
  const ctx = createRequestContext();
  const user = await getSessionUser(req);
  if (!isAdminUser(user)) {
    logRequest({ requestId: ctx.requestId, userId: user?.id, status: "FORBIDDEN", service: "ADMIN_PROVIDERS" });
    return NextResponse.json({ error: "Admin access required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const [services, dbOk, realtimeLatency, usage] = await Promise.all([
    Promise.all(SERVICES.map((s) => getProviderStatus(s))),
    prisma
      .$queryRaw`SELECT 1`
      .then(() => true)
      .catch(() => false),
    verifyRealtimeChannel(2_000),
    getTodayUsageSummary(),
  ]);

  logRequest({ requestId: ctx.requestId, userId: user!.id, service: "ADMIN_PROVIDERS", status: "SUCCESS" });

  return NextResponse.json({
    success: true,
    services,
    database: {
      connected: dbOk,
      status: dbOk ? "Connected" : "Unreachable",
    },
    realtime: {
      connected: realtimeLatency !== null,
      transport: "sse",
      roundtripLatencyMs: realtimeLatency,
    },
    usage,
  });
}

/**
 * PATCH /api/admin/providers — runtime provider selection override.
 * Body: { service: "SPEECH"|"TRANSLATION"|"TTS", provider: "GOOGLE"|"OPENAI"|"AZURE"|"env" }
 * "env" clears the override and reverts to the .env selection.
 * NOTE: changing the provider here does NOT invent credentials — the matching
 * environment variables must already be configured server-side.
 */
export async function PATCH(req: NextRequest) {
  const ctx = createRequestContext();
  const user = await getSessionUser(req);
  if (!isAdminUser(user)) {
    return NextResponse.json({ error: "Admin access required.", code: "FORBIDDEN" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as { service?: string; provider?: string };
    const service = body.service as ServiceType;
    const provider = body.provider as ProviderVendor | "env";

    if (!SERVICES.includes(service)) {
      return NextResponse.json({ error: "Invalid service.", code: "VALIDATION_ERROR" }, { status: 400 });
    }

    if (provider === "env") {
      await clearRuntimeProvider(service);
    } else if (provider === "GOOGLE" || provider === "OPENAI" || provider === "AZURE") {
      await setRuntimeProvider(service, provider, user!.id);
    } else {
      return NextResponse.json({ error: "Invalid provider.", code: "VALIDATION_ERROR" }, { status: 400 });
    }

    const status = await getProviderStatus(service);
    logRequest({
      requestId: ctx.requestId,
      userId: user!.id,
      provider: status.provider,
      service: "ADMIN_PROVIDERS",
      status: "SUCCESS",
      detail: `provider_selection_changed:${service}`,
    });

    return NextResponse.json({ success: true, service: status });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, userId: user?.id, service: "ADMIN_PROVIDERS", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { error: "Could not update the provider selection.", code: "UPDATE_FAILED" },
      { status: 500 }
    );
  }
}


