"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Globe,
  Search,
  Mic,
  Volume2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Filter,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { SUPPORTED_LANGUAGES, SUPPORTED_VOICES, getVoicesForLanguage } from "@/lib/languages";

export default function LanguagesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "indian" | "international">("all");
  const [playingCode, setPlayingCode] = useState<string | null>(null);

  const filteredLanguages = SUPPORTED_LANGUAGES.filter((lang) => {
    const matchesSearch =
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.code.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === "indian") {
      return ["kn", "hi", "te", "ta", "ml", "mr", "bn", "gu", "pa", "ur"].includes(lang.code);
    }
    if (filterType === "international") {
      return ["en", "es", "fr", "de", "pt", "ja", "ko", "ar"].includes(lang.code);
    }
    return true;
  });

  const testVoiceSample = (code: string, nativeName: string, name: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    let samplePhrase = `Hello, welcome to LinguaBridge AI in ${name}.`;
    if (code === "kn") {
      samplePhrase = "ನಮಸ್ಕಾರ, ಲಿಂಗ್ವಾಬ್ರಿಡ್ಜ್ ಎಐ ಗೆ ಸುಸ್ವಾಗತ.";
    } else if (code === "hi") {
      samplePhrase = "नमस्ते, लिंग्वा ब्रिज एआई में आपका स्वागत है।";
    }

    const ut = new SpeechSynthesisUtterance(samplePhrase);
    ut.lang = code === "kn" ? "kn-IN" : code === "hi" ? "hi-IN" : "en-US";
    setPlayingCode(code);
    ut.onend = () => setPlayingCode(null);
    ut.onerror = () => setPlayingCode(null);
    window.speechSynthesis.speak(ut);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <Globe className="w-3.5 h-3.5" />
          Scalable Language Architecture
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Supported Languages & Neural Voices
        </h1>
        <p className="text-sm sm:text-base text-gray-400">
          Explore high-fidelity speech recognition, bidirectional neural translation, and synthesized
          expressive voices across 18+ regional and global languages.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search languages (e.g. Kannada, ಕನ್ನಡ, Hindi)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-muted border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 w-full sm:w-auto">
          {(["all", "indian", "international"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                filterType === type
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-glow-cyan"
                  : "bg-surface-muted text-gray-400 border-white/5 hover:border-white/10 hover:text-white"
              }`}
            >
              {type === "all" ? "All Languages" : type === "indian" ? "Indian Languages (11)" : "International (7)"}
            </button>
          ))}
        </div>
      </div>

      {/* Languages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLanguages.map((lang) => {
          const voices = getVoicesForLanguage(lang.code);
          const isPlaying = playingCode === lang.code;

          return (
            <GlassCard key={lang.code} className="p-6 space-y-4 border-white/10 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{lang.flag}</span>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                        {lang.name}
                        {lang.popular && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                            Popular
                          </span>
                        )}
                      </h3>
                      <span className="text-xs text-cyan-400 font-mono">{lang.nativeName}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded">
                    {lang.code.toUpperCase()}
                  </span>
                </div>

                <div className="pt-4 space-y-2">
                  <div className="text-xs text-gray-400 flex items-center justify-between">
                    <span>Script:</span>
                    <span className="text-gray-200 font-medium">{lang.script || "Standard"}</span>
                  </div>
                  <div className="text-xs text-gray-400 flex items-center justify-between">
                    <span>Available Voices:</span>
                    <span className="text-gray-200 font-medium">{voices.length} Neural Models</span>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 pt-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" /> STT (Speech Capture)
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <CheckCircle2 className="w-3 h-3" /> Translation Engine
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    <CheckCircle2 className="w-3 h-3" /> Neural TTS
                  </span>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <Button
                  variant={isPlaying ? "glow" : "secondary"}
                  size="sm"
                  onClick={() => testVoiceSample(lang.code, lang.nativeName, lang.name)}
                  className="text-xs gap-1.5"
                >
                  <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? "animate-pulse text-black" : "text-cyan-400"}`} />
                  {isPlaying ? "Playing Sample..." : "Test Voice Sample"}
                </Button>

                <Link href={`/translator`}>
                  <Button variant="ghost" size="sm" className="text-xs text-gray-400 hover:text-white">
                    Translate &rarr;
                  </Button>
                </Link>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

