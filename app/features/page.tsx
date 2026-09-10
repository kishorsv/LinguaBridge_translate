"use client";

import React from "react";
import Link from "next/link";
import {
  Mic,
  Zap,
  Globe,
  Headphones,
  Shield,
  Activity,
  Layers,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Cpu,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function FeaturesPage() {
  const featureList = [
    {
      title: "Bi-Directional Real-Time Translation",
      desc: "Instant conversational translation (e.g. Kannada ⇄ English) with active acoustic streaming and natural sentence cadence.",
      icon: RefreshCw,
      tag: "Core Engine",
    },
    {
      title: "Zero Impersonation AI Ethics",
      desc: "Strict adherence to authenticity: translates your spoken words without fabricating or impersonating answers.",
      icon: Shield,
      tag: "Ethical AI",
    },
    {
      title: "Sub-400ms Streaming Latency",
      desc: "Optimized distributed pipeline from microphone buffer to synthesized voice broadcast under human conversational thresholds.",
      icon: Zap,
      tag: "Performance",
    },
    {
      title: "AI Interview Practice Sandbox",
      desc: "Safe simulation room with dynamic role-tailored questions, real-time translated transcripts, and AI feedback scorecards.",
      icon: Sparkles,
      tag: "Flagship",
    },
    {
      title: "18+ Regional & Global Languages",
      desc: "Full support for Indian languages (Kannada, Hindi, Telugu, Tamil, Marathi, etc.) and top international business languages.",
      icon: Globe,
      tag: "Coverage",
    },
    {
      title: "Ephemeral Audio Processing",
      desc: "Zero persistent storage of raw microphone recordings. Your audio remains strictly ephemeral and under your privacy control.",
      icon: Lock,
      tag: "Privacy First",
    },
    {
      title: "Pluggable AI Provider Abstraction",
      desc: "Modular architecture compatible with OpenAI Whisper/GPT-4o, Google Cloud Speech & Translate, Azure Speech, or offline Demo mode.",
      icon: Cpu,
      tag: "Architecture",
    },
    {
      title: "Interactive Audio Visualizer",
      desc: "Hardware-accelerated frequency analysis powered by the Web Audio API with intuitive microphone states.",
      icon: Headphones,
      tag: "User Experience",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          Production-Grade Multilingual Platform
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
          Engineered for Natural Human Connection
        </h1>
        <p className="text-base sm:text-lg text-gray-300">
          Discover the technology stack and architectural features that make LinguaBridge AI
          the premier multilingual speech communication platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {featureList.map((f, i) => {
          const Icon = f.icon;
          return (
            <GlassCard key={i} interactive className="p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                    {f.tag}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{f.title}</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* CTA Box */}
      <GlassCard glow="cyan" className="p-10 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          Experience These Features Live in Your Browser
        </h2>
        <p className="text-sm text-gray-300 max-w-xl mx-auto">
          No credit card required. Test out the Live Translator or explore our AI Interview Practice sandbox right now.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link href="/translator">
            <Button variant="glow" size="lg" className="font-semibold">
              <Mic className="w-4 h-4 mr-2 text-black" />
              Launch Live Translator
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

