import React from "react";
import Link from "next/link";
import { Shield, Lock, Eye, Trash2, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <Shield className="w-3.5 h-3.5" />
          Zero-Compromise Privacy Architecture
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Privacy Policy & Microphone Audio Retention
        </h1>
        <p className="text-sm text-gray-400">Last updated: September 2026</p>
      </div>

      <GlassCard className="p-8 space-y-6 text-sm text-gray-300 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            1. Core Principle: Speech Translation, Never Impersonation
          </h2>
          <p>
            LinguaBridge AI operates strictly as a real-time translation and communication bridge.
            We do not fabricate, secretly feed, or impersonate answers during real interviews or
            conversations.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-cyan-400" />
            2. Microphone Audio Processing & Ephemeral Handling
          </h2>
          <p>
            When you grant microphone permission to LinguaBridge AI, audio streams are converted
            into raw acoustic vectors in memory strictly to perform speech recognition and translation.
          </p>
          <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-cyan-200">
            <strong>Key Guarantee:</strong> Raw microphone audio recordings are NEVER stored permanently
            by default. Speech data is processed ephemerally and discarded immediately after transcription
            completes.
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            3. User Data Rights & Instant History Purge
          </h2>
          <p>
            You have absolute sovereignty over your account data. Under GDPR and CCPA provisions,
            you may at any time:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-gray-400">
            <li>Delete individual session transcripts from your Session History.</li>
            <li>Purge all historical conversation data with a single click in Settings.</li>
            <li>Opt out of any telemetry logging.</li>
            <li>Request complete account and profile erasure.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Pluggable AI Service Security</h2>
          <p>
            All API calls to translation providers (e.g. OpenAI, Google Cloud, Azure) are routed
            exclusively through secure, server-side encrypted tunnels. Client-side browser code never
            has access to secret master credentials.
          </p>
        </section>

        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
          <Link href="/settings">
            <Button variant="secondary" size="sm">
              Manage Privacy in Settings
            </Button>
          </Link>
          <Link href="/translator">
            <Button variant="glow" size="sm" className="font-semibold">
              Enter Translation Room
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

