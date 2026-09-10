"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mic,
  Zap,
  Globe,
  Headphones,
  ArrowRight,
  Shield,
  Activity,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function HowItWorksPage() {
  const [activeStage, setActiveStage] = useState(0);

  const stages = [
    {
      number: "01",
      name: "Speak & Acoustic Capture",
      title: "Microphone Audio Stream",
      latency: "80ms",
      desc: "When you speak (for example, in Kannada), your browser's Web Audio API captures high-fidelity audio chunks. Noise suppression, acoustic echo cancellation, and voice activity detection (VAD) ensure crisp signal capture.",
      tech: "Web Audio API • 16kHz PCM • Fast Fourier Transform (FFT)",
      icon: Mic,
    },
    {
      number: "02",
      name: "Speech-to-Text & Script Detection",
      title: "Acoustic Neural Decoding",
      latency: "140ms",
      desc: "Audio stream chunks are decoded into phonetic representations and transcribed into native text (such as Kannada script: ಕನ್ನಡ). Auto-language identification verifies dialect and speaker cadence.",
      tech: "Transformer STT Models • Whisper Architecture • VAD Segmentation",
      icon: Zap,
    },
    {
      number: "03",
      name: "Contextual Neural Translation",
      title: "Semantic & Idiom Alignment",
      latency: "120ms",
      desc: "Our neural translation engine maps colloquial expressions, technical engineering terms, and nuances from the source language into standard business English, preserving the speaker's true intent.",
      tech: "Attention Transduction • Domain Lexicons • Prompt Engineering",
      icon: Globe,
    },
    {
      number: "04",
      name: "Text-to-Speech & Acoustic Playback",
      title: "Expressive Neural Synthesis",
      latency: "80ms",
      desc: "The translated English text is synthesized into natural human speech using neural voice models. The synthesized audio is streamed immediately to the listener's headphones without conversational pauses.",
      tech: "Neural Vocoders • 48kHz HD Audio • Web Speech API",
      icon: Headphones,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <Activity className="w-3.5 h-3.5" />
          Real-Time Streaming Pipeline
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
          How LinguaBridge AI Works
        </h1>
        <p className="text-base sm:text-lg text-gray-300">
          A step-by-step breakdown of how your native spoken words are captured, translated, and
          delivered across languages in under 420 milliseconds.
        </p>
      </div>

      {/* Interactive 4-Stage Stepper */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Stage Selector (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          {stages.map((stg, idx) => {
            const Icon = stg.icon;
            const isSelected = activeStage === idx;
            return (
              <div
                key={idx}
                onClick={() => setActiveStage(idx)}
                className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                  isSelected
                    ? "bg-surface border-cyan-400 shadow-glow-cyan"
                    : "glass-panel border-white/5 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">
                      {stg.number}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{stg.name}</h4>
                      <span className="text-xs text-gray-400 font-mono">Stage Latency: ~{stg.latency}</span>
                    </div>
                  </div>
                  <Icon className={`w-5 h-5 ${isSelected ? "text-cyan-400" : "text-gray-500"}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Stage Detail Card (7 Cols) */}
        <div className="lg:col-span-7">
          <GlassCard glow="cyan" className="p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider block">
                  Stage {stages[activeStage].number} Deep Dive
                </span>
                <h3 className="text-2xl font-bold text-white mt-1">
                  {stages[activeStage].title}
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-800/40">
                ~{stages[activeStage].latency} processing
              </span>
            </div>

            <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
              {stages[activeStage].desc}
            </p>

            <div className="p-4 rounded-xl bg-background/50 border border-white/5 space-y-1">
              <span className="text-xs font-mono uppercase text-gray-400 block">
                Underlying Technology & Protocols
              </span>
              <p className="text-sm font-semibold text-cyan-300 font-mono">
                {stages[activeStage].tech}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-gray-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                Zero storage of raw audio files
              </span>
              <Link href="/translator">
                <Button variant="glow" size="sm" className="font-semibold text-xs">
                  Test Live Room
                  <ArrowRight className="w-3.5 h-3.5 ml-1 text-black" />
                </Button>
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Latency Budget Table */}
      <GlassCard className="p-6 sm:p-8 space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyan-400" />
          End-to-End Latency Budget
        </h3>
        <p className="text-sm text-gray-400">
          Human conversation typically tolerates pauses between 300ms and 500ms before feeling sluggish.
          Our pipeline is tuned to stay strictly within this conversational window.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
          <div className="p-4 rounded-xl bg-background/40 border border-white/5 text-center">
            <span className="text-xs text-gray-400 block">Audio Capture</span>
            <span className="text-xl font-bold text-cyan-400 font-mono">~80ms</span>
          </div>
          <div className="p-4 rounded-xl bg-background/40 border border-white/5 text-center">
            <span className="text-xs text-gray-400 block">STT Transcription</span>
            <span className="text-xl font-bold text-blue-400 font-mono">~140ms</span>
          </div>
          <div className="p-4 rounded-xl bg-background/40 border border-white/5 text-center">
            <span className="text-xs text-gray-400 block">Neural Translation</span>
            <span className="text-xl font-bold text-violet-400 font-mono">~120ms</span>
          </div>
          <div className="p-4 rounded-xl bg-background/40 border border-white/5 text-center">
            <span className="text-xs text-gray-400 block">TTS Synthesis</span>
            <span className="text-xl font-bold text-emerald-400 font-mono">~80ms</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

