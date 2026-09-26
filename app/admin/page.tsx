"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Terminal,
  Shield,
  Activity,
  Key,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Server,
  Lock,
  Settings2,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

interface ServiceStatus {
  service: "SPEECH" | "TRANSLATION" | "TTS";
  provider: string;
  mode: "live" | "demo";
  configured: boolean;
  missingEnv: string[];
  maskedKey: string | null;
  source: "env" | "db" | "default";
}

interface AdminPayload {
  success: boolean;
  services: ServiceStatus[];
  database: { connected: boolean; status: string };
  realtime: { connected: boolean; transport: string; roundtripLatencyMs: number | null };
  usage: { requests: number; characters: number; audioSeconds: number; estimatedCost: number; errorCount: number };
}

export default function AdminDashboardPage() {
  const [payload, setPayload] = useState<AdminPayload | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/providers");
      if (!res.ok) return;
      const data = (await res.json()) as AdminPayload;
      if (data.success) setPayload(data);
    } catch {
      // keep previous payload
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleTestConnection = async (service: string, label: string) => {
    setTesting(service);
    try {
      const res = await fetch("/api/admin/providers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service }),
      });
      const data = await res.json();
      setBanner(
        data.success
          ? `${label} connected successfully${data.latencyMs != null ? ` (${data.latencyMs}ms)` : ""}.`
          : data.message || `Unable to connect to ${label.toLowerCase()}.`
      );
      setTimeout(() => setBanner(null), 5000);
    } catch {
      setBanner("Unable to reach the server.");
    } finally {
      setTesting(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-violet-400" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin & Provider Control</h1>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Real-time health monitoring, masked secret management, and AI pipeline orchestration.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/40 border border-violet-500/30 text-violet-300 text-xs font-mono">
          <Lock className="w-3.5 h-3.5" />
          Admin Authorization Active
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-surface-muted/60 border border-white/10 text-sm text-gray-200 flex items-center gap-2">
          {banner.startsWith("Unable") || banner.includes("not configured") ? (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          {banner}
        </div>
      )}

      {/* Provider Configuration quick link */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5">
        <div className="flex items-center gap-3">
          <Settings2 className="w-4 h-4 text-cyan-400" />
          <span className="text-sm text-gray-200">Select providers, review masked keys and run real connection tests.</span>
        </div>
        <Link href="/admin/providers">
          <Button variant="glow" size="sm" className="text-xs font-semibold">
            <Settings2 className="w-3.5 h-3.5 mr-1.5 text-black" />
            Provider Configuration
          </Button>
        </Link>
      </div>

      {/* Real System Telemetry */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="p-5 space-y-1">
          <span className="text-xs text-gray-400 font-mono">Database</span>
          <span className={`text-2xl font-bold block ${payload?.database?.connected ? "text-emerald-400" : "text-red-400"}`}>
            {payload?.database?.connected ? "Online" : "Down"}
          </span>
          <span className="text-[11px] text-gray-500 font-mono">SELECT 1 verified</span>
        </GlassCard>

        <GlassCard className="p-5 space-y-1">
          <span className="text-xs text-gray-400 font-mono">API Requests Today</span>
          <span className="text-2xl font-bold text-cyan-400 block">
            {payload?.usage?.requests ?? 0}
          </span>
          <span className="text-[11px] text-gray-500 font-mono">{payload?.usage?.errorCount ?? 0} errors</span>
        </GlassCard>

        <GlassCard className="p-5 space-y-1">
          <span className="text-xs text-gray-400 font-mono">Characters Today</span>
          <span className="text-2xl font-bold text-white block">
            {(payload?.usage?.characters ?? 0).toLocaleString()}
          </span>
          <span className="text-[11px] text-emerald-400 font-mono">
            Est. ${(payload?.usage?.estimatedCost ?? 0).toFixed(4)}
          </span>
        </GlassCard>

        <GlassCard className="p-5 space-y-1">
          <span className="text-xs text-gray-400 font-mono">Realtime Channel</span>
          <span className={`text-2xl font-bold block ${payload?.realtime?.connected ? "text-violet-400" : "text-red-400"}`}>
            {payload?.realtime?.connected ? "Live" : "Down"}
          </span>
          <span className="text-[11px] text-gray-500 font-mono">
            SSE{payload?.realtime?.roundtripLatencyMs != null ? ` · ${payload.realtime.roundtripLatencyMs}ms` : ""}
          </span>
        </GlassCard>
      </div>

      {/* Provider Health & Masked Key Management — real server-side status */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            Active AI Providers &amp; Masked Secret Keys
          </h3>
          <span className="text-xs text-gray-400 font-mono">Raw keys never exposed to client</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(payload?.services ?? []).map((s) => {
            const label = s.service === "SPEECH" ? "Speech-to-Text" : s.service === "TRANSLATION" ? "Translation" : "Text-to-Speech";
            return (
              <GlassCard key={s.service} className="p-6 space-y-4 border-white/10 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase bg-surface-muted px-2 py-0.5 rounded text-cyan-300">
                      {s.service}
                    </span>
                    <div
                      className={`flex items-center gap-1.5 text-xs font-mono ${
                        s.mode === "live"
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full animate-pulse ${
                          s.mode === "live" ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                      />
                      {s.mode === "live" ? "LIVE" : "DEMO MODE"}
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-white">{label}</h4>

                  <div className="space-y-1.5 text-xs text-gray-400">
                    <div className="flex justify-between">
                      <span>Selected Provider:</span>
                      <span className="text-cyan-400 font-mono">{s.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Credential Source:</span>
                      <span className="text-gray-300 font-mono uppercase">{s.source}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Missing Env Vars:</span>
                      <span className="text-gray-300 font-mono truncate max-w-[160px]" title={s.missingEnv.join(", ")}>
                        {s.mode === "live" ? "None" : s.missingEnv.join(", ")}
                      </span>
                    </div>
                  </div>

                  {/* Masked Secret Key Display — never the real value */}
                  <div className="p-3 rounded-xl bg-background/60 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-1">
                      <Key className="w-3 h-3 text-cyan-400" />
                      Masked API Credential
                    </span>
                    <span className="font-mono text-xs text-gray-300 tracking-wider block">
                      {s.maskedKey ?? "••••••••••••••••"}
                    </span>
                  </div>
                </div>

                {/* Real Test Connection button */}
                <div className="pt-3 border-t border-white/5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTestConnection(s.service, label)}
                    isLoading={testing === s.service}
                    className="w-full text-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                    Test Connection
                  </Button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}

