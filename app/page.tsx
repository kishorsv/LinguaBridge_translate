"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mic,
  ArrowRight,
  Sparkles,
  Shield,
  Zap,
  Globe,
  CheckCircle2,
  Users,
  Briefcase,
  Layers,
  ChevronDown,
  Volume2,
  Headphones,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { HeroSection } from "@/components/hero/HeroSection";
import { HeroLiveDemo } from "@/components/hero/HeroLiveDemo";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const steps = [
    {
      step: "01",
      title: "Speak",
      desc: "Speak naturally into your microphone in your mother tongue (e.g. Kannada).",
      icon: Mic,
      color: "from-cyan-500 to-blue-500",
    },
    {
      step: "02",
      title: "Understand",
      desc: "Real-time acoustic analysis transcribes audio and preserves nuances with sub-100ms capture.",
      icon: Zap,
      color: "from-blue-500 to-indigo-500",
    },
    {
      step: "03",
      title: "Translate",
      desc: "Contextual neural engine bridges idioms and technical concepts into the listener's language.",
      icon: Globe,
      color: "from-indigo-500 to-violet-500",
    },
    {
      step: "04",
      title: "Communicate",
      desc: "High-fidelity synthesized speech delivers your original message naturally to your conversation partner.",
      icon: Headphones,
      color: "from-violet-500 to-purple-500",
    },
  ];

  const useCases = [
    {
      title: "Job Interviews",
      desc: "Confidently express your technical expertise in your native language while interviewers hear crisp business English.",
      icon: Briefcase,
      badge: "Flagship",
    },
    {
      title: "International Meetings",
      desc: "Collaborate seamlessly across global engineering and business teams without conversational barriers.",
      icon: Users,
      badge: "Collaboration",
    },
    {
      title: "Remote Collaboration",
      desc: "Pair program, review architecture docs, and brainstorm with teammates regardless of language background.",
      icon: Layers,
      badge: "Productivity",
    },
    {
      title: "Presentations & Demos",
      desc: "Deliver high-impact product walkthroughs with simultaneous transcript and voice broadcast.",
      icon: Sparkles,
      badge: "High Impact",
    },
    {
      title: "Customer Conversations",
      desc: "Support and negotiate with regional and global clients in their preferred native tongue.",
      icon: Globe,
      badge: "Enterprise",
    },
    {
      title: "Language Learning & Practice",
      desc: "Train your speaking confidence with side-by-side pronunciation comparisons and instant acoustic feedback.",
      icon: Mic,
      badge: "Education",
    },
  ];

  const faqs = [
    {
      q: "Does LinguaBridge AI impersonate or generate my answers for me?",
      a: "No. Absolutely not. Our strict core product principle is: 'LinguaBridge translates your speech. It does not generate or impersonate your answers.' We are a communication and translation bridge so your authentic thoughts reach the listener clearly.",
    },
    {
      q: "How fast is the translation latency?",
      a: "Our streaming architecture achieves an average end-to-end latency of ~380ms to 450ms. As you finish speaking a phrase, the synthesized speech is already being generated and delivered.",
    },
    {
      q: "Are my voice recordings permanently stored?",
      a: "No. LinguaBridge does NOT store raw microphone recordings by default. Audio is processed ephemerally in real time. Stored transcripts are opt-in and you can permanently purge all session history at any time from your settings.",
    },
    {
      q: "How does the Interview Practice Mode work?",
      a: "Interview Practice provides a realistic video-call simulation with an AI interviewer. You answer questions in your native language (like Kannada), review the English translated output, and receive a comprehensive post-interview feedback scorecard detailing grammar, vocabulary, clarity, and pacing.",
    },
    {
      q: "Can I use LinguaBridge for free?",
      a: "Yes! Our Free tier includes 60 free minutes of real-time translation every month. You can also test the live interactive demo right on this website without entering any credit card.",
    },
  ];

  return (
    <div className="space-y-28 pb-20">
      {/* 1. Cinematic Hero */}
      <HeroSection />

      {/* Interactive Demo */}
      <section id="demo" className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs uppercase font-semibold tracking-widest text-secondary font-mono">
            Interactive Test Drive
          </span>
          <h2 className="text-2xl font-bold text-white mt-1 font-display">
            Experience the Real-Time Translation Pipeline
          </h2>
        </div>
        <HeroLiveDemo />
      </section>

      {/* 2. CORE ETHICAL PRODUCT PRINCIPLE */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard glow="blue" className="p-8 sm:p-10 border-blue-500/30 text-center relative overflow-hidden">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-400/20 text-cyan-400 flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Built on Trust: A Communication Assistant, Never an Impersonator
            </h3>
            <blockquote className="text-base sm:text-lg text-cyan-200 font-medium italic">
              &ldquo;LinguaBridge translates your speech. It does not generate or impersonate your answers.&rdquo;
            </blockquote>
            <p className="text-sm text-gray-300 leading-relaxed">
              We empower people to express their genuine knowledge, cultural depth, and technical expertise
              in the language they think best in, bridging it with precision into international business conversations.
            </p>
          </div>
        </GlassCard>
      </section>

      {/* 3. HOW IT WORKS: 4-STEP PIPELINE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs uppercase font-semibold tracking-widest text-cyan-400 font-mono">
            Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            How the Real-Time Pipeline Works
          </h2>
          <p className="text-sm sm:text-base text-gray-400">
            From your microphone to the listener&apos;s headphones in under 400 milliseconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <GlassCard key={idx} className="relative p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-md border border-cyan-500/20">
                    STEP {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-surface-muted border border-white/10 flex items-center justify-center text-cyan-300">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 4. INTERVIEW PRACTICE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-violet-400">
              Dedicated Simulation Room
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Master High-Stakes Conversations with AI Interview Practice
            </h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Safely practice real-world engineering, product, or leadership interviews.
              Answer naturally in your native language (e.g. Kannada), review the real-time
              English translated delivery, and get instant feedback on grammar, vocabulary, clarity,
              and speaking cadence.
            </p>

            <ul className="space-y-3">
              {[
                "Targeted questions tailored to Role & Seniority",
                "Real-time side-by-side native & English transcripts",
                "AI feedback report: Grammar, Vocabulary, Clarity & Pace",
                "Completely private sandbox before your real interviews",
              ].map((point, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm text-gray-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link href="/interview-practice">
                <Button variant="primary" size="lg">
                  Launch Interview Practice
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Interactive Preview Mockup Card */}
          <div className="lg:col-span-7">
            <GlassCard glow="violet" className="p-6 sm:p-8 border-white/10 space-y-6">
              {/* Header simulator */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs font-semibold text-white">
                    Live Practice: Software Engineer (FAANG Track)
                  </span>
                </div>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                  Timer: 12:40
                </span>
              </div>

              {/* AI Interviewer prompt */}
              <div className="p-4 rounded-xl bg-surface-muted/70 border border-white/5 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">
                    AI
                  </div>
                  <span className="text-xs font-semibold text-violet-300">
                    Interviewer (Global English)
                  </span>
                </div>
                <p className="text-sm text-gray-200">
                  &ldquo;How do you approach optimizing high-throughput APIs when facing latency spikes and database bottlenecks?&rdquo;
                </p>
              </div>

              {/* Candidate native answer + translated */}
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/20 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-400">
                      Your Spoken Answer (ಕನ್ನಡ)
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">Recorded via Mic</span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-200">
                    &ldquo;ನಾವು ರೆಡಿಸ್ ಕ್ಲಸ್ಟರ್ ಬಳಸಿ 99.9% ಪ್ರಶ್ನೆಗಳನ್ನು ಕಡಿಮೆ ಲೇಟೆನ್ಸಿಯಲ್ಲಿ ತಲುಪಿಸುತ್ತೇವೆ.&rdquo;
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-surface-muted/50 border border-white/5 space-y-1.5">
                  <span className="text-xs font-semibold text-violet-300">
                    Target Translated Output (English)
                  </span>
                  <p className="text-xs sm:text-sm text-gray-200 font-medium">
                    &ldquo;By utilizing a Redis cluster, we deliver 99.9% of queries with sub-millisecond latency.&rdquo;
                  </p>
                </div>
              </div>

              {/* Mini Scorecard Preview */}
              <div className="grid grid-cols-4 gap-2 pt-2 text-center">
                <div className="p-2.5 rounded-lg bg-background/50 border border-white/5">
                  <span className="text-xs text-gray-400 block">Grammar</span>
                  <span className="text-sm font-bold text-cyan-400">92%</span>
                </div>
                <div className="p-2.5 rounded-lg bg-background/50 border border-white/5">
                  <span className="text-xs text-gray-400 block">Vocab</span>
                  <span className="text-sm font-bold text-violet-400">95%</span>
                </div>
                <div className="p-2.5 rounded-lg bg-background/50 border border-white/5">
                  <span className="text-xs text-gray-400 block">Clarity</span>
                  <span className="text-sm font-bold text-cyan-400">96%</span>
                </div>
                <div className="p-2.5 rounded-lg bg-background/50 border border-white/5">
                  <span className="text-xs text-gray-400 block">Cadence</span>
                  <span className="text-sm font-bold text-emerald-400">89%</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 4.5. NEW INNOVATION: CULTURAL & TONE NUANCE ENGINE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard glow="cyan" className="p-8 sm:p-10 border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-surface to-violet-950/20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                <Sparkles className="w-3.5 h-3.5" />
                <span>NEW INNOVATION &bull; Cultural Intelligence</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Beyond Literal Words: Master Tone, Idioms &amp; Etiquette
              </h2>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                Literal translation often strips away politeness, context, and regional idioms. LinguaBridge&apos;s new <strong>Cultural &amp; Tone Nuance Engine</strong> preserves respectful honorifics, demystifies regional proverbs, and lets you dynamically toggle between <strong>Professional</strong>, <strong>Casual</strong>, and <strong>Diplomatic</strong> phrasing.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-surface-muted/60 border border-white/5 text-center">
                  <span className="text-base block mb-1">👔</span>
                  <span className="text-xs font-bold text-cyan-300 block">Professional</span>
                  <span className="text-[10px] text-gray-400">Interviews &amp; Execs</span>
                </div>
                <div className="p-3 rounded-xl bg-surface-muted/60 border border-white/5 text-center">
                  <span className="text-base block mb-1">☕</span>
                  <span className="text-xs font-bold text-emerald-300 block">Casual</span>
                  <span className="text-[10px] text-gray-400">Team &amp; Friends</span>
                </div>
                <div className="p-3 rounded-xl bg-surface-muted/60 border border-white/5 text-center">
                  <span className="text-base block mb-1">🕊️</span>
                  <span className="text-xs font-bold text-violet-300 block">Diplomatic</span>
                  <span className="text-[10px] text-gray-400">Tactful Negotiation</span>
                </div>
              </div>
              <div className="pt-2">
                <Link href="/translator">
                  <Button variant="glow" size="md">
                    Try Nuance Engine in Translator
                    <ArrowRight className="w-4 h-4 ml-2 text-black" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Visual Example Card */}
            <div className="lg:col-span-6 space-y-3">
              <div className="p-4 rounded-xl bg-background/60 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-300 flex items-center gap-1.5">
                    💡 Kannada Idiom Detected
                  </span>
                  <span className="text-[11px] font-mono text-gray-400">Confidence: 96%</span>
                </div>
                <p className="text-sm font-semibold text-white">
                  &ldquo;ತುಪ್ಪ ಹಾಕಿದಂತೆ (Thuppa Haakidante)&rdquo;
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-white/5">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-mono">LITERAL:</span>
                    <span className="text-gray-300">Like pouring ghee</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-cyan-400 block font-mono">CULTURAL EQUIVALENT:</span>
                    <span className="text-cyan-200 font-medium">Seamless execution / clockwork</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-background/60 border border-cyan-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Formality &amp; Politeness Radar</span>
                  <span className="text-sm font-bold text-white">Honorific Etiquette: 98% Score</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    High Deference
                  </span>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 5. SUPPORTED LANGUAGES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase font-semibold tracking-widest text-cyan-400 font-mono">
              Global Coverage
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Indian & International Languages Supported
            </h2>
          </div>
          <Link href="/languages">
            <Button variant="secondary" size="sm">
              Explore All 18+ Languages
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {SUPPORTED_LANGUAGES.slice(0, 12).map((lang) => (
            <GlassCard key={lang.code} interactive className="p-4 text-center space-y-1.5">
              <span className="text-3xl block">{lang.flag}</span>
              <h4 className="text-sm font-bold text-white">{lang.name}</h4>
              <p className="text-xs text-cyan-400 font-mono">{lang.nativeName}</p>
              <div className="pt-2 flex items-center justify-center gap-1">
                <span className="text-[10px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded font-mono">
                  STT • TTS
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 6. USE CASES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-xs uppercase font-semibold tracking-widest text-cyan-400 font-mono">
            Everyday Applications
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Designed for Critical Communication Moments
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {useCases.map((uc, i) => {
            const Icon = uc.icon;
            return (
              <GlassCard key={i} interactive className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-gray-400 bg-white/5 px-2.5 py-0.5 rounded-full">
                    {uc.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{uc.title}</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{uc.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <span className="text-xs uppercase font-semibold tracking-widest text-cyan-400 font-mono">
            Clarity & Transparency
          </span>
          <h2 className="text-3xl font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <GlassCard
              key={idx}
              className="p-5 cursor-pointer transition-all border-white/10 hover:border-cyan-500/30"
              onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
            >
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-base font-semibold text-white">{faq.q}</h4>
                <ChevronDown
                  className={`w-4 h-4 text-cyan-400 transition-transform duration-200 flex-shrink-0 ${
                    activeFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </div>
              {activeFaq === idx && (
                <p className="text-sm text-gray-300 pt-3 border-t border-white/5 mt-3 leading-relaxed">
                  {faq.a}
                </p>
              )}
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 8. FINAL CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard glow="cyan" className="p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Ready to Speak Your Language Freely?
            </h2>
            <p className="text-sm sm:text-base text-gray-300">
              Join thousands of professionals breaking language barriers in high-stakes
              interviews, cross-border engineering teams, and global conferences.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link href="/translator">
                <Button variant="glow" size="lg" className="w-full sm:w-auto font-semibold">
                  <Mic className="w-4 h-4 mr-2 text-black" />
                  Launch Live Translator
                </Button>
              </Link>
              <Link href="/interview-practice">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Try Interview Practice
                </Button>
              </Link>
            </div>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}

