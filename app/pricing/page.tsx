"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Sparkles, Zap, Shield, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const tiers = [
    {
      name: "Free Starter",
      tagline: "Essential real-time translation for casual conversations.",
      price: "$0",
      period: "forever",
      minutes: "60 translation minutes / mo",
      highlight: false,
      features: [
        "60 live translation minutes monthly",
        "Kannada ⇄ English full bi-directional support",
        "18+ global & regional languages",
        "Live audio visualizer & Web Audio support",
        "Community support & updates",
      ],
      cta: "Get Started Free",
      variant: "secondary" as const,
    },
    {
      name: "Pro Professional",
      tagline: "High-volume translation & AI Interview Practice sandbox.",
      price: annual ? "$24" : "$29",
      period: "per month",
      minutes: "500 translation minutes / mo",
      highlight: true,
      badge: "Most Popular",
      features: [
        "500 live translation minutes monthly",
        "Dedicated AI Interview Practice sandbox",
        "Post-interview language & clarity scorecards",
        "Ultra-low latency streaming (<380ms priority)",
        "Neural voice selection with pitch/speed control",
        "Exportable transcript history & reports",
        "Priority customer support",
      ],
      cta: "Upgrade to Pro",
      variant: "glow" as const,
    },
    {
      name: "Business Enterprise",
      tagline: "Tailored for international engineering teams & organizations.",
      price: annual ? "$79" : "$99",
      period: "per month",
      minutes: "Unlimited team minutes",
      highlight: false,
      features: [
        "Unlimited live translation minutes",
        "Multi-seat team workspace management",
        "Custom technical vocabulary & domain glossaries",
        "SLA guarantee: 99.9% uptime & dedicated servers",
        "Admin API key rotation & health dashboard",
        "Enterprise GDPR/SOC2 compliance & audit logs",
        "Dedicated account manager",
      ],
      cta: "Contact Enterprise",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          Transparent & Scalable Pricing
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
          Invest in Global Communication
        </h1>
        <p className="text-base sm:text-lg text-gray-300">
          Speak in your native language with zero barriers. Choose a plan tailored to your needs.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="pt-4 flex items-center justify-center gap-3 text-sm">
          <span className={!annual ? "text-white font-medium" : "text-gray-400"}>Monthly</span>
          <button
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6 rounded-full bg-surface-muted border border-white/10 p-0.5 transition-colors relative"
          >
            <div
              className={`w-5 h-5 rounded-full bg-cyan-400 transition-transform ${
                annual ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
          <span className={annual ? "text-white font-medium flex items-center gap-1.5" : "text-gray-400"}>
            Annual Billing
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              Save 20%
            </span>
          </span>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {tiers.map((t, idx) => (
          <GlassCard
            key={idx}
            glow={t.highlight ? "cyan" : "none"}
            className={`p-8 space-y-6 flex flex-col justify-between ${
              t.highlight ? "border-cyan-500/40 shadow-glow-cyan" : "border-white/10"
            }`}
          >
            <div className="space-y-4">
              {t.badge && (
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 inline-block">
                  {t.badge}
                </span>
              )}
              <h3 className="text-2xl font-bold text-white">{t.name}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{t.tagline}</p>

              <div className="pt-2">
                <span className="text-4xl font-extrabold text-white">{t.price}</span>
                <span className="text-xs text-gray-400 ml-1 font-mono">/ {t.period}</span>
              </div>

              <div className="p-3 rounded-xl bg-background/50 border border-white/5 text-xs font-mono text-cyan-300">
                {t.minutes}
              </div>

              <ul className="space-y-3 pt-3 border-t border-white/10">
                {t.features.map((feat, fIdx) => (
                  <li key={fIdx} className="text-xs sm:text-sm text-gray-300 flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <Link href="/translator">
                <Button
                  variant={t.variant}
                  className="w-full font-semibold"
                  onClick={() => setSelectedTier(t.name)}
                >
                  {t.cta}
                </Button>
              </Link>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Principle guarantee */}
      <div className="text-center text-xs text-gray-400 flex items-center justify-center gap-2">
        <Shield className="w-4 h-4 text-cyan-400" />
        <span>All plans include our zero-impersonation guarantee and ephemeral audio processing.</span>
      </div>
    </div>
  );
}

