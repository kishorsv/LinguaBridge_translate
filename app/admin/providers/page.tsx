"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Terminal,
  ShieldCheck,
  ShieldAlert,
  Mic,
  Languages,
  Volume2,
  Database,
  Radio,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FlaskConical,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

interface ProviderServiceStatus {
  service: "SPEECH" | "TRANSLATION" | "TTS";
  provider: string;
  mode: "live" | "demo";
  configured: boolean;
  missingEnv: string[];
  maskedKey: string | null;
  source: "env" | "db" | "default";
}

interface AdminProvidersResponse {
  success: boolean;
  services?: ProviderServiceStatus[];
  database?: { connected: boolean; status: string };
  realtime?: { connected: boolean; transport: string; roundtripLatencyMs: number | null };
  usage?: { requests: number; characters: number; audioSeconds: number; estimatedCost: number; errorCount: number };
}

interface TestResult {
  ok: boolean;
  message: string;
  latencyMs?: number;
}

const SERVICE_META: Record<string, { label: string; icon: React.ReactNode; envHint: string }> = {
  SPEECH: {
    label: "Speech-to-Text",
    icon: <Mic className="w-4 h-4 text-cyan-400" />,
    envHint: "GOOGLE_TRANSLATE_API_KEY · OPENAI_API_KEY · AZURE_SPEECH_KEY + AZURE_SPEECH_REGION",
  },
  TRANSLATION: {
    label: "Translation",
    icon: <Languages className="w-4 h-4 text-violet-400" />,
    envHint: "GOOGLE_TRANSLATE_API_KEY · OPENAI_API_KEY · AZURE_TRANSLATOR_KEY + AZURE_TRANSLATOR_REGION",
  },
  TTS: {
    label: "Text-to-Speech",
    icon: <Volume2 className="w-4 h-4 text-emerald-400" />,
    envHint: "GOOGLE_TRANSLATE_API_KEY · OPENAI_API_KEY · AZURE_SPEECH_KEY + AZURE_SPEECH_REGION",
  },
};

function StatusDot({ state }: { state: "ok" | "demo" | "down" }) {
  const color = state === "ok" ? "bg-emerald-400" : state === "demo" ? "bg-amber-400" : "bg-red-500";
  return <span className={`w-2.5 h-2.5 rounded-full ${color} animate-pulse inline-block`} />;
}

export default function AdminProvidersPage() {
  const [data, setData] = useState<AdminProvidersResponse | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
  const [savingProvider, setSavingProvider] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/providers");
      if (res.status === 403) {
        setAccessDenied(true);
        return;
      }
      const json = (await res.json()) as AdminProvidersResponse;
      if (json.success) setData(json);
    } catch {
      // keep previous data
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runTest = async (service: string) => {
    setTesting(service);
    setTestResults((prev) => ({ ...prev, [service]: { ok: false, message: "Testing…" } }));
    try {
      const res = await fetch("/api/admin/providers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service }),
      });
      const json = await res.json();
      setTestResults((prev) => ({
        ...prev,
        [service]: { ok: Boolean(json.success), message: json.message || (json.success ? "Connected." : "Check failed."), latencyMs: json.latencyMs },
      }));
    } catch {
      setTestResults((prev) => ({ ...prev, [service]: { ok: false, message: "Unable to reach the server." } }));
    } finally {
      setTesting(null);
    }
  };

  const changeProvider = async (service: string, provider: string) => {
    setSavingProvider(service);
    try {
      await fetch("/api/admin/providers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, provider }),
      });
      await load();
    } finally {
      setSavingProvider(null);
    }
  };

  if (accessDenied) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <GlassCard className="p-10 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">Admin access required</h1>
          <p className="text-sm text-gray-400">
            Provider configuration is restricted to administrators. Use the one-click
            <span className="text-cyan-300 font-semibold"> Demo Admin </span>
            button on the login page to continue.
          </p>
          <Link href="/login?redirect=/admin/providers" className="inline-block">
            <Button variant="glow" size="sm">Go to Login</Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const services = data?.services ?? [];
  const dotState = (mode?: string, connected?: boolean): "ok" | "demo" | "down" => {
    if (connected === undefined) {
      return mode === "live" ? "ok" : mode === "demo" ? "demo" : "down";
    }
    return connected ? "ok" : "down";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-violet-400" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Provider Configuration</h1>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Real server-side status of every subsystem. API keys stay on the server — only masked previews are shown.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/40 border border-violet-500/30 text-violet-300 text-xs font-mono">
          <ShieldCheck className="w-3.5 h-3.5" />
          Server-side checks only
        </div>
      </div>

      {/* Demo mode notice */}
      {services.some((s) => s.mode === "demo") && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          <FlaskConical className="w-4 h-4 shrink-0" />
          <span>
            <strong>DEMO MODE</strong> — one or more services have no live credentials. Add the listed environment
            variables server-side (never in the browser) and restart to enable live mode.
          </span>
        </div>
      )}

      {/* Core infrastructure status (requirement 7) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {services.map((s) => (
          <GlassCard key={s.service} className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-gray-300">
                {SERVICE_META[s.service]?.icon}
                {SERVICE_META[s.service]?.label}
              </span>
              <StatusDot state={dotState(s.mode)} />
            </div>
            <div className="text-lg font-bold text-white">
              {s.mode === "live" ? "● Configured" : s.mode === "demo" ? "● Demo" : "● Not configured"}
            </div>
            <div className="text-[11px] font-mono text-gray-500">{s.provider}</div>
          </GlassCard>
        ))}
        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-gray-300">
              <Database className="w-4 h-4 text-blue-400" />
              Database
            </span>
            <StatusDot state={dotState(undefined, data?.database?.connected)} />
          </div>
          <div className="text-lg font-bold text-white">
            {data?.database?.connected ? "● Connected" : "● Unreachable"}
          </div>
          <div className="text-[11px] font-mono text-gray-500">SELECT 1 roundtrip</div>
        </GlassCard>
        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-gray-300">
              <Radio className="w-4 h-4 text-pink-400" />
              Realtime
            </span>
            <StatusDot state={dotState(undefined, data?.realtime?.connected)} />
          </div>
          <div className="text-lg font-bold text-white">
            {data?.realtime?.connected ? "● Connected" : "● Down"}
          </div>
          <div className="text-[11px] font-mono text-gray-500">
            SSE{data?.realtime?.roundtripLatencyMs != null ? ` · ${data.realtime.roundtripLatencyMs}ms` : ""}
          </div>
        </GlassCard>
      </div>

      {/* Per-service configuration & connection tests */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-cyan-400" />
          API Provider Selection &amp; Connection Tests
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {services.map((s) => {
            const result = testResults[s.service];
            return (
              <GlassCard key={s.service} className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    {SERVICE_META[s.service]?.icon}
                    {SERVICE_META[s.service]?.label}
                  </h4>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                      s.mode === "live"
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {s.mode === "live" ? "LIVE" : "DEMO"}
                  </span>
                </div>

                {/* Provider selection (requirement 1: one provider per service) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Selected provider</label>
                  <select
                    value={s.source === "db" ? s.provider : "env"}
                    onChange={(e) => changeProvider(s.service, e.target.value)}
                    disabled={savingProvider === s.service}
                    className="w-full bg-surface-muted border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500/50 cursor-pointer"
                  >
                    <option value="env">Follow .env ({s.provider})</option>
                    <option value="GOOGLE">Google Cloud</option>
                    <option value="OPENAI">OpenAI</option>
                    <option value="AZURE">Azure</option>
                  </select>
                </div>

                {/* Masked credential — never the real value (requirement 7) */}
                <div className="p-3 rounded-xl bg-background/60 border border-white/5 space-y-1">
                  <span className="text-[10px] font-mono text-gray-500 uppercase">API Key</span>
                  <span className="font-mono text-xs text-gray-300 tracking-wider block">
                    {s.maskedKey ?? "••••••••••••••••"}
                  </span>
                </div>

                {/* Missing env var NAMES (never values) */}
                {s.mode === "demo" && (
                  <div className="text-[11px] text-amber-300/90 font-mono leading-relaxed">
                    Missing: {s.missingEnv.join(", ") || SERVICE_META[s.service]?.envHint}
                  </div>
                )}

                {/* Test Connection (requirement 9) */}
                <div className="pt-3 border-t border-white/5 space-y-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => runTest(s.service)}
                    isLoading={testing === s.service}
                    className="w-full text-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                    Test Connection
                  </Button>
                  {result && (
                    <div
                      className={`flex items-start gap-1.5 text-xs p-2.5 rounded-lg border ${
                        result.ok
                          ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                          : "bg-red-950/40 border-red-500/40 text-red-300"
                      }`}
                    >
                      {result.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>
                        {result.message}
                        {result.latencyMs != null && ` (${result.latencyMs}ms)`}
                      </span>
                    </div>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Usage telemetry (requirement 15) */}
      {data?.usage && (
        <GlassCard className="p-6">
          <h3 className="text-sm font-bold text-white mb-3">Today&apos;s Provider Usage (metered server-side)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
            {[
              { label: "Requests", value: data.usage.requests },
              { label: "Characters", value: data.usage.characters.toLocaleString() },
              { label: "Audio Seconds", value: Math.round(data.usage.audioSeconds) },
              { label: "Est. Cost", value: `$${data.usage.estimatedCost.toFixed(4)}` },
              { label: "Errors", value: data.usage.errorCount },
            ].map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="text-xl font-bold text-cyan-300">{m.value}</div>
                <div className="text-[10px] font-mono uppercase text-gray-500">{m.label}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

