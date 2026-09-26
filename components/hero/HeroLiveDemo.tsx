"use client";

import React, { useState } from "react";
import { Mic, Volume2, ArrowRight, Sparkles, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSpeechPipeline } from "@/hooks/useSpeechPipeline";

const SAMPLE_DEMOS = [
  {
    kannada: "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ.",
    english: "Hello, it's a pleasure to meet you.",
    context: "Warm Introduction",
  },
  {
    kannada: "ನಾನು ರಿಯಾಕ್ಟ್ ಮತ್ತು ನೆಕ್ಸ್ಟ್ ಜೆಎಸ್ ನಲ್ಲಿ ಅನುಭವ ಹೊಂದಿದ್ದೇನೆ.",
    english: "I have extensive experience working with React and Next.js.",
    context: "Technical Interview",
  },
  {
    kannada: "ನನ್ನ ಮುಖ್ಯ ಗುರಿ ಗ್ರಾಹಕರ ಅನುಭವವನ್ನು ಸುಧಾರಿಸುವುದು.",
    english: "My primary objective is improving customer experience and reliability.",
    context: "Product Leadership",
  },
];

export function HeroLiveDemo() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const [sourceText, setSourceText] = useState(SAMPLE_DEMOS[0].kannada);
  const [targetText, setTargetText] = useState(SAMPLE_DEMOS[0].english);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const { startListening, stopListening, state, audioLevel } = useSpeechPipeline({
    sourceLang: "kn",
    targetLang: "en",
    onTranscriptionComplete: (orig, trans) => {
      setSourceText(orig);
      setTargetText(trans);
    },
  });

  const handleSelectSample = async (index: number) => {
    setActiveSampleIndex(index);
    const sample = SAMPLE_DEMOS[index];
    setSourceText(sample.kannada);
    setIsTranslating(true);

    try {
      const res = await fetch("/api/translation/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sample.kannada,
          sourceLang: "kn",
          targetLang: "en",
        }),
      });
      const data = await res.json();
      setTargetText(data.translatedText || sample.english);
    } catch {
      setTargetText(sample.english);
    } finally {
      setIsTranslating(false);
    }
  };

  const playEnglishVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(targetText);
    utterance.lang = "en-US";
    utterance.rate = 1.0;
    setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full">
      {/* Sample Selector Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        <span className="text-xs font-semibold text-gray-400 mr-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Try live sample phrases:
        </span>
        {SAMPLE_DEMOS.map((sample, idx) => (
          <button
            key={idx}
            onClick={() => handleSelectSample(idx)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeSampleIndex === idx
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-glow-cyan"
                : "bg-surface-muted text-gray-400 border border-white/5 hover:border-white/10 hover:text-white"
            }`}
          >
            {sample.context}
          </button>
        ))}
      </div>

      {/* Main 3-Column Visualizer Bridge */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
        {/* Left: Kannada Source */}
        <div className="lg:col-span-5">
          <GlassCard glow="cyan" className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🇮🇳</span>
                <div>
                  <h4 className="text-sm font-semibold text-white">Kannada</h4>
                  <span className="text-xs text-cyan-400 font-mono">ಕನ್ನಡ (Native Voice)</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-cyan-950/40 text-cyan-400 border border-cyan-800/40 px-2.5 py-0.5 rounded-full text-[11px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Live Mic
              </div>
            </div>

            {/* Kannada Spoken Bubble */}
            <div className="min-h-[100px] p-4 rounded-xl bg-background/50 border border-white/5 flex flex-col justify-between mb-4">
              <p className="text-base text-gray-100 font-medium leading-relaxed font-sans">
                &ldquo;{sourceText}&rdquo;
              </p>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                <span className="text-[11px] text-gray-500 font-mono">Web Audio Stream</span>
                {/* Audio Waveform Simulator */}
                <div className="flex items-center gap-1 h-4">
                  {[40, 75, 95, 60, 80, 45, 90, 65, 30].map((h, i) => (
                    <div
                      key={i}
                      className="w-1 bg-cyan-400 rounded-full transition-all duration-150"
                      style={{
                        height: state === "LISTENING" ? `${(audioLevel / 100) * h + 20}%` : `${h * 0.4}%`,
                        opacity: state === "LISTENING" ? 1 : 0.4,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Mic Action Bar */}
            <div className="flex items-center gap-3">
              <Button
                variant={state === "LISTENING" ? "glow" : "secondary"}
                size="sm"
                onClick={state === "LISTENING" ? stopListening : startListening}
                className="gap-2"
              >
                <Mic className={`w-4 h-4 ${state === "LISTENING" ? "animate-pulse text-black" : "text-cyan-400"}`} />
                {state === "LISTENING" ? "Listening..." : "Speak in Kannada"}
              </Button>
              <span className="text-xs text-gray-500">or click a sample above</span>
            </div>
          </GlassCard>
        </div>

        {/* Center: Real-time Translation Bridge Indicator */}
        <div className="lg:col-span-1 flex flex-col items-center justify-center py-2 lg:py-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-500 to-violet-600 p-[1px] shadow-glow-cyan flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-surface flex items-center justify-center text-cyan-400">
              {isTranslating ? (
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              ) : (
                <ArrowRight className="w-4 h-4 text-cyan-300" />
              )}
            </div>
          </div>
          <span className="text-[11px] font-mono text-cyan-400 mt-2 font-medium">380ms</span>
        </div>

        {/* Right: English Target */}
        <div className="lg:col-span-5">
          <GlassCard glow="violet" className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🇬🇧</span>
                <div>
                  <h4 className="text-sm font-semibold text-white">English</h4>
                  <span className="text-xs text-violet-400 font-mono">Global Business Accent</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-violet-950/40 text-violet-400 border border-violet-800/40 px-2.5 py-0.5 rounded-full text-[11px] font-mono">
                <CheckCircle2 className="w-3 h-3 text-violet-400" />
                Preserved Meaning
              </div>
            </div>

            {/* Translated English Output Bubble */}
            <div className="min-h-[100px] p-4 rounded-xl bg-background/50 border border-white/5 flex flex-col justify-between mb-4">
              <p className="text-base text-gray-100 font-medium leading-relaxed font-sans">
                &ldquo;{targetText}&rdquo;
              </p>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                <span className="text-[11px] text-gray-500 font-mono">Synthesized Speech</span>
                <div className="flex items-center gap-1 h-4">
                  {[50, 85, 60, 95, 70, 80, 55, 90, 40].map((h, i) => (
                    <div
                      key={i}
                      className="w-1 bg-violet-400 rounded-full transition-all duration-150"
                      style={{
                        height: isPlayingAudio ? `${h}%` : `${h * 0.4}%`,
                        opacity: isPlayingAudio ? 1 : 0.4,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Speech Playback Bar */}
            <div className="flex items-center gap-3">
              <Button
                variant={isPlayingAudio ? "glow" : "secondary"}
                size="sm"
                onClick={playEnglishVoice}
                className="gap-2"
              >
                <Volume2 className={`w-4 h-4 ${isPlayingAudio ? "text-black animate-pulse" : "text-violet-400"}`} />
                {isPlayingAudio ? "Speaking English..." : "Play Natural Audio"}
              </Button>
              <span className="text-xs text-gray-500">Neural voice output</span>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

