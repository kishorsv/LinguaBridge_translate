"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Layers,
  Globe as GlobeIcon,
  Zap,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  Mic,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { StatCard, ScoreBar } from "@/components/ui/StatCard";
import { Skeleton, StatCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/components/system/ThemeProvider";
import { getLanguageByCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

interface SummaryPayload {
  success: boolean;
  stats: {
    translationMinutes: number;
    totalSessions: number;
    interviewSessions: number;
    languages: number;
    averageLatencyMs: number;
    totalWords: number;
    apiRequests: number;
    estimatedCost: number;
  };
  weeklyActivity: { day: string; minutes: number; sessions: number }[];
  languageDistribution: { language: string; count: number; percentage: number }[];
  recentSessions: {
    id: string;
    title: string;
    sourceLang: string;
    targetLang: string;
    sessionType: string;
    status: string;
    durationSec: number;
    latencyAvgMs: number;
    createdAt: string;
  }[];
  interviewProgress: {
    sessions: number;
    overallScore: number;
    grammarScore: number;
    vocabScore: number;
    clarityScore: number;
    confidenceScore: number;
  };
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const [data, setData] = useState<SummaryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { variant } = useTheme();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/summary", { cache: "no-store" });
      if (!res.ok) throw new Error("failed");
      setData((await res.json()) as SummaryPayload);
    } catch {
      setError("Could not load dashboard data. Please retry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = data?.stats;
  const chartColors = [variant.primary, variant.secondary, variant.accent, variant.muted, "#64748B", "#94A3B8"];

  return (
    <div className="space-y-6 py-2">
      {/* Greeting header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight">
            {greeting()} <span aria-hidden>👋</span>
          </h1>
          <p className="text-sm text-muted mt-1">Ready to communicate?</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={load} isLoading={loading} className="text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" aria-hidden />
            Refresh
          </Button>
          <Link href="/translator">
            <Button variant="glow" size="sm" className="text-xs font-semibold">
              <Mic className="w-3.5 h-3.5 mr-1.5 text-black" aria-hidden />
              Start Translating
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <GlassCard className="p-4 border-danger/30 bg-danger/8">
          <p className="text-sm text-danger">{error}</p>
          <Button variant="secondary" size="sm" className="mt-2 text-xs" onClick={load}>Retry</Button>
        </GlassCard>
      )}

      {/* Stat cards — real database values */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {loading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Translation Minutes" value={stats.translationMinutes} icon={Clock} tone="secondary" hint={`${stats.totalWords.toLocaleString()} words processed`} />
            <StatCard label="Sessions" value={stats.totalSessions} icon={Layers} tone="primary" hint={`${stats.interviewSessions} interview sessions`} />
            <StatCard label="Languages" value={stats.languages} icon={GlobeIcon} tone="accent" hint="supported in catalog" />
            <StatCard label="Avg Latency" value={stats.averageLatencyMs} suffix="ms" icon={Zap} tone="success" hint="target: under 450ms" />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Translation activity — real weekly aggregates */}
        <GlassCard className="xl:col-span-3">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white font-display">Translation Activity</h3>
            <p className="text-[11px] text-muted font-mono">last 7 days · minutes from session durations</p>
          </div>
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <div className="h-52 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.weeklyActivity ?? []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lbActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={variant.secondary} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={variant.secondary} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: "rgb(var(--c-muted))", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgb(var(--c-muted))", fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip
                    contentStyle={{
                      background: "rgb(var(--c-surface))",
                      border: "1px solid rgb(var(--c-text) / 0.12)",
                      borderRadius: 12,
                      color: "rgb(var(--c-text))",
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="minutes" stroke={variant.secondary} strokeWidth={2.2} fill="url(#lbActivity)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        {/* Language usage — real session pairs */}
        <GlassCard className="xl:col-span-2">
          <h3 className="text-sm font-bold text-white font-display mb-1">Language Usage</h3>
          <p className="text-[11px] text-muted font-mono mb-3">share of session languages</p>
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : (data?.languageDistribution?.length ?? 0) === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-muted">No sessions yet</div>
          ) : (
            <div className="h-52 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.languageDistribution ?? []}
                    dataKey="count"
                    nameKey="language"
                    innerRadius="58%"
                    outerRadius="85%"
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {(data?.languageDistribution ?? []).map((entry, i) => (
                      <Cell key={entry.language} fill={chartColors[i % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgb(var(--c-surface))",
                      border: "1px solid rgb(var(--c-text) / 0.12)",
                      borderRadius: 12,
                      color: "rgb(var(--c-text))",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-x-3 gap-y-1">
                {(data?.languageDistribution ?? []).slice(0, 4).map((l, i) => (
                  <span key={l.language} className="flex items-center gap-1 text-[10px] font-mono text-muted">
                    <span className="w-2 h-2 rounded-full" style={{ background: chartColors[i % chartColors.length] }} aria-hidden />
                    {getLanguageByCode(l.language).name} · {l.percentage}%
                  </span>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Interview progress + recent sessions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-accent" aria-hidden />
            <h3 className="text-sm font-bold text-white font-display">Interview Progress</h3>
          </div>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-7 w-full" />)}
            </div>
          ) : (data?.interviewProgress.sessions ?? 0) === 0 ? (
            <div className="text-center py-6">
              <p className="text-sm text-muted">No interview sessions yet.</p>
              <Link href="/interview-practice" className="inline-block mt-3">
                <Button variant="secondary" size="sm" className="text-xs">Start an interview</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <ScoreBar label="Communication" score={data?.interviewProgress.overallScore ?? 0} />
              <ScoreBar label="Vocabulary" score={data?.interviewProgress.vocabScore ?? 0} />
              <ScoreBar label="Clarity" score={data?.interviewProgress.clarityScore ?? 0} />
              <ScoreBar label="Grammar" score={data?.interviewProgress.grammarScore ?? 0} />
            </div>
          )}
        </GlassCard>

        <GlassCard className="xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white font-display">Recent Sessions</h3>
            <Link href="/sessions" className="text-[11px] font-mono text-secondary hover:text-white flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" aria-hidden />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-11 w-full" />)}
            </div>
          ) : (data?.recentSessions.length ?? 0) === 0 ? (
            <EmptyState icon={null} title="No sessions yet" message="Start your first conversation to see your history here." actionLabel="Start Translating" actionHref="/translator" />
          ) : (
            <ul className="space-y-2">
              {data?.recentSessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/25 flex items-center justify-center shrink-0">
                      <span className="text-xs">{getLanguageByCode(s.sourceLang).flag}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{s.title}</p>
                      <p className="text-[11px] font-mono text-muted truncate">
                        {getLanguageByCode(s.sourceLang).name} → {getLanguageByCode(s.targetLang).name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-mono text-muted">{Math.round((s.durationSec || 0) / 60)}m</p>
                    <p className={cn("text-[10px] font-mono", s.status === "ACTIVE" ? "text-success" : "text-muted")}>{s.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

