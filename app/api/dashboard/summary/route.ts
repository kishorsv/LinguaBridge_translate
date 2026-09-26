import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface WeekBucket {
  day: string;
  minutes: number;
  sessions: number;
}

/**
 * GET /api/dashboard/summary
 * Every number here is aggregated from the database — no mock data.
 */
export async function GET(req: NextRequest) {
  const ctx = createRequestContext();
  try {
    const user = await getSessionUser(req);

    const [sessions, interviewSessions, languageCount, usageAgg] = await Promise.all([
      prisma.translationSession.findMany({
        where: user ? { userId: user.id } : undefined,
        orderBy: { createdAt: "desc" },
        take: 200,
        select: {
          id: true,
          title: true,
          sourceLang: true,
          targetLang: true,
          sessionType: true,
          status: true,
          durationSec: true,
          wordsCount: true,
          latencyAvgMs: true,
          createdAt: true,
        },
      }),
      prisma.interviewSession.findMany({
        where: user ? { userId: user.id } : undefined,
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          jobRole: true,
          overallScore: true,
          grammarScore: true,
          vocabScore: true,
          clarityScore: true,
          confidenceScore: true,
          createdAt: true,
        },
      }),
      prisma.language.count(),
      prisma.apiUsageRecord.aggregate({
        where: user ? { userId: user.id } : undefined,
        _count: { _all: true },
        _sum: { estimatedCost: true, characters: true },
      }),
    ]);

    const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSec || 0), 0);
    const totalMinutes = Math.round(totalSeconds / 60);
    const totalWords = sessions.reduce((acc, s) => acc + (s.wordsCount || 0), 0);
    const averageLatencyMs =
      sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + (s.latencyAvgMs || 0), 0) / sessions.length)
        : 0;

    // Weekly activity (last 7 days, real session timestamps)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekly: WeekBucket[] = [];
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
      weekly.push({
        day: dayNames[day.getDay()],
        minutes: Math.round(inRange.reduce((acc, s) => acc + (s.durationSec || 0), 0) / 60),
        sessions: inRange.length,
      });
    }

    // Language distribution from real session pairs
    const langCounts = new Map<string, number>();
    for (const s of sessions) {
      langCounts.set(s.sourceLang, (langCounts.get(s.sourceLang) ?? 0) + 1);
      langCounts.set(s.targetLang, (langCounts.get(s.targetLang) ?? 0) + 1);
    }
    const totalLangMentions = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const languageDistribution = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([language, count]) => ({
        language,
        count,
        percentage: totalLangMentions > 0 ? Math.round((count / totalLangMentions) * 100) : 0,
      }));

    // Interview practice progress (real averages)
    const completedInterviews = interviewSessions.filter((s) => s.overallScore != null);
    const avg = (values: (number | null)[]) => {
      const nums = values.filter((v): v is number => v != null);
      return nums.length > 0 ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0;
    };
    const interviewProgress = {
      sessions: interviewSessions.length,
      overallScore: avg(completedInterviews.map((s) => s.overallScore)),
      grammarScore: avg(completedInterviews.map((s) => s.grammarScore)),
      vocabScore: avg(completedInterviews.map((s) => s.vocabScore)),
      clarityScore: avg(completedInterviews.map((s) => s.clarityScore)),
      confidenceScore: avg(completedInterviews.map((s) => s.confidenceScore)),
    };

    logRequest({ requestId: ctx.requestId, userId: user?.id, service: "DASHBOARD", status: "SUCCESS" });

    return NextResponse.json({
      success: true,
      stats: {
        translationMinutes: totalMinutes,
        totalSessions: sessions.length,
        interviewSessions: interviewSessions.length,
        languages: languageCount,
        averageLatencyMs,
        totalWords,
        apiRequests: usageAgg._count._all,
        estimatedCost: Math.round((usageAgg._sum.estimatedCost ?? 0) * 10000) / 10000,
      },
      weeklyActivity: weekly,
      languageDistribution,
      recentSessions: sessions.slice(0, 6),
      interviewProgress,
    });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "DASHBOARD", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json(
      { success: false, error: "Could not load dashboard data.", code: "DATABASE_ERROR" },
      { status: 500 }
    );
  }
}
