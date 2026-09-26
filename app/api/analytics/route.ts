import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/analytics — 100% database-derived telemetry.
 * When there is no data yet the response reports zeros and the UI renders
 * empty states. Mock numbers are NEVER substituted for real values.
 */
export async function GET() {
  const ctx = createRequestContext();
  try {
    const [sessions, interviewCount, usageRows] = await Promise.all([
      prisma.translationSession.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
        select: {
          sourceLang: true,
          targetLang: true,
          durationSec: true,
          wordsCount: true,
          latencyAvgMs: true,
          createdAt: true,
        },
      }),
      prisma.interviewSession.count(),
      prisma.apiUsageRecord.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
        select: { latencyMs: true, status: true, provider: true, service: true },
      }),
    ]);

    const totalMinutes = Math.round(sessions.reduce((acc, s) => acc + (s.durationSec || 0), 0) / 60);
    const totalWords = sessions.reduce((acc, s) => acc + (s.wordsCount || 0), 0);
    const averageLatencyMs =
      sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + (s.latencyAvgMs || 0), 0) / sessions.length)
        : 0;

    // Accuracy proxy: share of successful provider calls (real usage telemetry)
    const successfulCalls = usageRows.filter((r) => r.status === "SUCCESS").length;
    const accuracyRate =
      usageRows.length > 0 ? Math.round((successfulCalls / usageRows.length) * 1000) / 10 : 0;

    // Language distribution from real session pairs
    const langCounts = new Map<string, number>();
    for (const s of sessions) {
      langCounts.set(s.sourceLang, (langCounts.get(s.sourceLang) ?? 0) + 1);
      langCounts.set(s.targetLang, (langCounts.get(s.targetLang) ?? 0) + 1);
    }
    const totalMentions = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const languageDistribution = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([language, count]) => ({
        language,
        count,
        percentage: totalMentions > 0 ? Math.round((count / totalMentions) * 100) : 0,
      }));

    // Weekly activity from real timestamps
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(day.getDate() + 1);
      const inRange = sessions.filter((s) => {
        const created = new Date(s.createdAt);
        return created >= day && created < next;
      });
      weeklyActivity.push({
        day: dayNames[day.getDay()],
        minutes: Math.round(inRange.reduce((acc, s) => acc + (s.durationSec || 0), 0) / 60),
        sessions: inRange.length,
      });
    }

    // Latency percentiles from real usage records
    const latencies = usageRows
      .map((r) => r.latencyMs)
      .filter((l) => l > 0)
      .sort((a, b) => a - b);
    const percentile = (p: number) =>
      latencies.length > 0 ? latencies[Math.min(latencies.length - 1, Math.floor((p / 100) * latencies.length))] : 0;

    logRequest({ requestId: ctx.requestId, service: "ANALYTICS", status: "SUCCESS" });

    return NextResponse.json({
      success: true,
      analytics: {
        totalMinutes,
        totalWords,
        totalSessions: sessions.length + interviewCount,
        averageLatencyMs,
        accuracyRate,
        languageDistribution,
        weeklyActivity,
        latency: {
          p50: percentile(50),
          p95: percentile(95),
          p99: percentile(99),
        },
        providerCalls: usageRows.length,
        hasData: sessions.length > 0 || usageRows.length > 0,
      },
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "ANALYTICS", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { success: false, error: "Could not load analytics.", code: "DATABASE_ERROR" },
      { status: 500 }
    );
  }
}


