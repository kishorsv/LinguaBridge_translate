import { prisma } from "./prisma";

/**
 * Usage metering + quota enforcement for provider API calls.
 * Stored data contains metrics only — NEVER secrets.
 */

export type ApiService = "STT" | "TRANSLATION" | "TTS";
export type UsageStatus = "SUCCESS" | "ERROR" | "RATE_LIMITED";

/** Rough USD estimates from public list pricing (documented approximations). */
const EST_COST_PER_CHAR: Record<ApiService, Record<string, number>> = {
  TRANSLATION: { GOOGLE: 0.00002, OPENAI: 0.0000005, AZURE: 0.00001, DEMO: 0 },
  TTS: { GOOGLE: 0.000016, OPENAI: 0.000015, AZURE: 0.000016, DEMO: 0 },
  STT: { GOOGLE: 0, OPENAI: 0, AZURE: 0, DEMO: 0 },
};

const EST_COST_PER_AUDIO_SEC: Record<string, number> = {
  GOOGLE: 0.0004,
  OPENAI: 0.0001,
  AZURE: 0.000278,
  DEMO: 0,
};

export interface UsageEntry {
  userId?: string | null;
  sessionId?: string | null;
  provider: string;
  service: ApiService;
  audioSeconds?: number;
  characters?: number;
  tokens?: number;
  latencyMs?: number;
  status?: UsageStatus;
  errorCode?: string | null;
}

/** Records one provider API usage row. Best-effort — never breaks the request. */
export async function recordUsage(entry: UsageEntry): Promise<void> {
  try {
    const audioSeconds = Math.max(0, entry.audioSeconds ?? 0);
    const characters = Math.max(0, Math.round(entry.characters ?? 0));
    const estimatedCost =
      audioSeconds > 0
        ? audioSeconds * (EST_COST_PER_AUDIO_SEC[entry.provider] ?? 0)
        : characters * (EST_COST_PER_CHAR[entry.service]?.[entry.provider] ?? 0);

    await prisma.apiUsageRecord.create({
      data: {
        userId: entry.userId ?? null,
        sessionId: entry.sessionId ?? null,
        provider: entry.provider,
        service: entry.service,
        audioSeconds,
        characters,
        tokens: entry.tokens ?? 0,
        latencyMs: entry.latencyMs ?? 0,
        status: entry.status ?? "SUCCESS",
        errorCode: entry.errorCode ?? null,
        estimatedCost,
      },
    });
  } catch (err) {
    // Usage logging must never break a user request.
    console.warn(
      JSON.stringify({
        msg: "usage_record_failed",
        errorCode: err instanceof Error ? err.name : "UNKNOWN",
        timestamp: new Date().toISOString(),
      })
    );
  }
}

// --- Daily quotas ------------------------------------------------------------

const DAILY_CHAR_LIMIT: Record<ApiService, number> = {
  TRANSLATION: 200_000,
  TTS: 100_000,
  STT: Number.MAX_SAFE_INTEGER,
};

const DAILY_AUDIO_SEC_LIMIT: Record<ApiService, number> = {
  STT: 3_600,
  TRANSLATION: Number.MAX_SAFE_INTEGER,
  TTS: Number.MAX_SAFE_INTEGER,
};

export interface UsageQuotaResult {
  allowed: boolean;
  code?: "QUOTA_EXCEEDED";
  service?: ApiService;
  used?: number;
  limit?: number;
  unit?: "characters" | "audioSeconds";
}

function startOfUtcDay(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

/** Enforces per-user daily usage caps. Anonymous users are IP-rate-limited instead. */
export async function checkUsageQuota(
  userId: string | null,
  service: ApiService
): Promise<UsageQuotaResult> {
  if (!userId) return { allowed: true };

  try {
    const agg = await prisma.apiUsageRecord.aggregate({
      where: {
        userId,
        service,
        status: "SUCCESS",
        createdAt: { gte: startOfUtcDay() },
      },
      _sum: { characters: true, audioSeconds: true },
    });

    const charLimit = DAILY_CHAR_LIMIT[service];
    if (Number.isFinite(charLimit) && (agg._sum.characters ?? 0) >= charLimit) {
      return { allowed: false, code: "QUOTA_EXCEEDED", service, used: agg._sum.characters ?? 0, limit: charLimit, unit: "characters" };
    }

    const audioLimit = DAILY_AUDIO_SEC_LIMIT[service];
    if (Number.isFinite(audioLimit) && (agg._sum.audioSeconds ?? 0) >= audioLimit) {
      return { allowed: false, code: "QUOTA_EXCEEDED", service, used: Math.round(agg._sum.audioSeconds ?? 0), limit: audioLimit, unit: "audioSeconds" };
    }

    return { allowed: true };
  } catch {
    // Quota check failure must not block the request pipeline.
    return { allowed: true };
  }
}

export interface UsageSummary {
  requests: number;
  characters: number;
  audioSeconds: number;
  estimatedCost: number;
  errorCount: number;
}

export async function getTodayUsageSummary(): Promise<UsageSummary> {
  try {
    const agg = await prisma.apiUsageRecord.aggregate({
      where: { createdAt: { gte: startOfUtcDay() } },
      _sum: { characters: true, audioSeconds: true, estimatedCost: true },
      _count: { _all: true },
    });
    const errors = await prisma.apiUsageRecord.count({
      where: { createdAt: { gte: startOfUtcDay() }, status: { not: "SUCCESS" } },
    });
    return {
      requests: agg._count._all,
      characters: agg._sum.characters ?? 0,
      audioSeconds: Math.round(agg._sum.audioSeconds ?? 0),
      estimatedCost: Math.round((agg._sum.estimatedCost ?? 0) * 10000) / 10000,
      errorCount: errors,
    };
  } catch {
    return { requests: 0, characters: 0, audioSeconds: 0, estimatedCost: 0, errorCount: 0 };
  }
}
