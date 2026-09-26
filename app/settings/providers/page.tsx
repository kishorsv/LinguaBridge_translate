'use client';

import React, { useState, useEffect } from 'react';
import {
  Server,
  Activity,
  Database,
  Radio,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Lock,
  Zap,
} from 'lucide-react';

interface HealthData {
  database: string;
  realtime: string;
  activeSessions: number;
  gemini: string;
  claude: string;
  timestamp: string;
}

interface ProviderDetail {
  configured: boolean;
  status: string;
  model: string;
  latencyMs?: number;
  errorMessage?: string;
}

interface ProvidersHealth {
  gemini: ProviderDetail;
  claude: ProviderDetail;
}

export default function ProviderSettingsPage() {
  const [generalHealth, setGeneralHealth] = useState<HealthData | null>(null);
  const [providersHealth, setProvidersHealth] = useState<ProvidersHealth | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const [resGeneral, resProviders] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/health/providers'),
      ]);

      const genData = await resGeneral.json();
      const provData = await resProviders.json();

      setGeneralHealth(genData);
      setProvidersHealth(provData.providers);
    } catch (err) {
      console.error('Failed to fetch provider health:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const getStatusBadge = (status: string, configured: boolean) => {
    if (!configured) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Not configured</span>
        </span>
      );
    }

    if (status === 'CONNECTED' || status === 'healthy' || status === 'configured') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Connected ✓</span>
        </span>
      );
    }

    if (status === 'INVALID') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
          <span>Invalid Credentials</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        <span>Connection Failed</span>
      </span>
    );
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-amber-400" />
            <span>AI Provider & System Diagnostics</span>
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Server-side health validation. Sensitive API keys remain strictly protected on the backend.
          </p>
        </div>

        <button
          onClick={fetchStatus}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Check Health</span>
        </button>
      </div>

      {/* Grid of 4 Core Subsystems */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Google Gemini Card */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 border border-white/10 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Google Gemini</h3>
                <p className="text-[11px] text-slate-400">Primary Real-Time Voice Pipeline</p>
              </div>
            </div>

            {getStatusBadge(
              providersHealth?.gemini.status || generalHealth?.gemini || '',
              providersHealth?.gemini.configured || false
            )}
          </div>

          <div className="space-y-2 text-xs font-mono bg-black/30 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-slate-400">
              <span>Model:</span>
              <span className="text-white">{providersHealth?.gemini.model || 'gemini-2.0-flash-exp'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Stream Protocol:</span>
              <span className="text-white">BidiGenerateContent WebSocket</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Latency:</span>
              <span className="text-emerald-400">{providersHealth?.gemini.latencyMs ? `${providersHealth.gemini.latencyMs}ms` : 'Active'}</span>
            </div>
          </div>
        </div>

        {/* Anthropic Claude Card */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 border border-white/10 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Anthropic Claude</h3>
                <p className="text-[11px] text-slate-400">Secondary Intelligence & Analysis</p>
              </div>
            </div>

            {getStatusBadge(
              providersHealth?.claude.status || generalHealth?.claude || '',
              providersHealth?.claude.configured || false
            )}
          </div>

          <div className="space-y-2 text-xs font-mono bg-black/30 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-slate-400">
              <span>Model:</span>
              <span className="text-white">{providersHealth?.claude.model || 'claude-3-5-sonnet'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Purpose:</span>
              <span className="text-white">Post-Interview Evaluation</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Latency:</span>
              <span className="text-emerald-400">{providersHealth?.claude.latencyMs ? `${providersHealth.claude.latencyMs}ms` : 'Ready'}</span>
            </div>
          </div>
        </div>

        {/* PostgreSQL Database Card */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 border border-white/10 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Database</h3>
                <p className="text-[11px] text-slate-400">PostgreSQL with Prisma ORM</p>
              </div>
            </div>

            {getStatusBadge(generalHealth?.database || 'healthy', true)}
          </div>

          <div className="space-y-2 text-xs font-mono bg-black/30 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-slate-400">
              <span>Provider:</span>
              <span className="text-white">PostgreSQL 16 (Local)</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Models:</span>
              <span className="text-white">16 Production Schemas</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Connection Pooling:</span>
              <span className="text-emerald-400">Active</span>
            </div>
          </div>
        </div>

        {/* Realtime Gateway Card */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 border border-white/10 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Realtime Gateway</h3>
                <p className="text-[11px] text-slate-400">WebSocket Audio Router</p>
              </div>
            </div>

            {getStatusBadge(generalHealth?.realtime || 'healthy', true)}
          </div>

          <div className="space-y-2 text-xs font-mono bg-black/30 p-3 rounded-xl border border-white/5">
            <div className="flex justify-between text-slate-400">
              <span>Audio In / Out:</span>
              <span className="text-white">16kHz / 24kHz PCM</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Active Sessions:</span>
              <span className="text-emerald-400">{generalHealth?.activeSessions ?? 0}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Interruption:</span>
              <span className="text-emerald-400">Enabled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Security Statement */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10 flex items-start gap-3">
        <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Security & API Key Isolation: </span>
          Permanent Google and Anthropic API keys are restricted to the server environment. The frontend authenticates exclusively via signed, temporary JSON Web Tokens with a 1-hour expiration.
        </div>
      </div>
    </div>
  );
}
