import React from "react";
import Link from "next/link";
import { Shield, FileText } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <FileText className="w-3.5 h-3.5" />
          Terms of Service
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Platform Terms & Ethical Guidelines
        </h1>
        <p className="text-sm text-gray-400">Effective Date: September 2026</p>
      </div>

      <GlassCard className="p-8 space-y-6 text-sm text-gray-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using LinguaBridge AI, you agree to be bound by these Terms of Service.
            If you disagree with any part of these terms, you may discontinue use of the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">2. Acceptable Use Policy</h2>
          <p>
            LinguaBridge AI is designed to assist real-time speech translation and language practice.
            Users may not utilize this platform to impersonate other identities, generate deceptive
            fraudulent communications, or transmit harmful content.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">3. Ethical AI Principle</h2>
          <p className="text-cyan-200 italic">
            &ldquo;LinguaBridge translates your speech. It does not generate or impersonate your answers.&rdquo;
          </p>
          <p>
            We uphold strict guidelines ensuring that translated speech faithfully represents the speaker&apos;s
            original utterances without automated answer generation during real evaluations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">4. Service Availability & Latency SLAs</h2>
          <p>
            While LinguaBridge AI strives for 99.9% uptime and sub-450ms translation latency, real-time
            performance depends partially on local network conditions, microphone hardware, and
            browser capabilities.
          </p>
        </section>
      </GlassCard>
    </div>
  );
}

