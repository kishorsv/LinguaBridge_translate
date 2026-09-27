"use client";

import React, { useState } from "react";
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  Volume2,
  Check,
  ChevronDown,
  ChevronUp,
  Award,
  Globe,
  Smile,
  Briefcase,
  Scale,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CulturalNuanceAnalysis, ToneRegister } from "@/types";

interface CulturalNuancePanelProps {
  analysis: CulturalNuanceAnalysis | null;
  activeRegister: ToneRegister;
  onSelectRegister: (register: ToneRegister, text: string) => void;
  onPlayAudio?: (text: string) => void;
  sourceLangName: string;
  targetLangName: string;
  className?: string;
}

export function CulturalNuancePanel({
  analysis,
  activeRegister,
  onSelectRegister,
  onPlayAudio,
  sourceLangName,
  targetLangName,
  className = "",
}: CulturalNuancePanelProps) {
  const [selectedIdiomIndex, setSelectedIdiomIndex] = useState<number | null>(0);
  const [showAllTips, setShowAllTips] = useState(false);

  if (!analysis) {
    return null;
  }

  const {
    detectedTone,
    formalityScore,
    politenessScore,
    culturalConfidence,
    idiomsDetected,
    culturalEtiquetteTips,
    registerTranslations,
  } = analysis;

  const currentRegisterText = registerTranslations[activeRegister];

  return (
    <GlassCard glow="cyan" className={`p-5 space-y-4 border-cyan-500/20 ${className}`}>
      {/* 1. Header with Live Tone Radar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 text-cyan-300">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-white tracking-wide">
                Cultural & Tone Nuance Engine
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                AI Nuance v2
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Adapting {sourceLangName} cultural etiquette & tone into {targetLangName}
            </p>
          </div>
        </div>

        {/* Politeness & Formality Indicators */}
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-lg bg-surface-muted border border-white/5 text-[11px] font-mono flex items-center gap-1.5">
            <span className="text-gray-400">Tone:</span>
            <span className="font-semibold text-cyan-300">{detectedTone}</span>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
            Polite: <strong>{politenessScore}%</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-violet-950/30 border border-violet-500/30 text-[11px] font-mono text-violet-300">
            Formality: <strong>{formalityScore}%</strong>
          </div>
        </div>
      </div>

      {/* 2. Tone Register Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-gray-300 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-cyan-400" />
            Select Target Tone Register:
          </span>
          <span className="text-[11px] text-gray-500">
            Instant phrasing adaptation
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Professional Register */}
          <button
            type="button"
            onClick={() => onSelectRegister("professional", registerTranslations.professional)}
            className={`p-3 rounded-xl border text-left transition-all ${
              activeRegister === "professional"
                ? "bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border-cyan-400 shadow-glow-cyan text-white"
                : "bg-surface-muted/60 hover:bg-white/5 border-white/5 text-gray-300 hover:text-white"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold flex items-center gap-1.5 text-cyan-300">
                <Briefcase className="w-3.5 h-3.5" />
                Professional
              </span>
              {activeRegister === "professional" && <Check className="w-3.5 h-3.5 text-cyan-400" />}
            </div>
            <p className="text-[11px] text-gray-400 line-clamp-2">
              {registerTranslations.professional}
            </p>
          </button>

          {/* Casual Register */}
          <button
            type="button"
            onClick={() => onSelectRegister("casual", registerTranslations.casual)}
            className={`p-3 rounded-xl border text-left transition-all ${
              activeRegister === "casual"
                ? "bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border-emerald-400 shadow-glow-emerald text-white"
                : "bg-surface-muted/60 hover:bg-white/5 border-white/5 text-gray-300 hover:text-white"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold flex items-center gap-1.5 text-emerald-300">
                <Smile className="w-3.5 h-3.5" />
                Casual & Friendly
              </span>
              {activeRegister === "casual" && <Check className="w-3.5 h-3.5 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-gray-400 line-clamp-2">
              {registerTranslations.casual}
            </p>
          </button>

          {/* Diplomatic Register */}
          <button
            type="button"
            onClick={() => onSelectRegister("diplomatic", registerTranslations.diplomatic)}
            className={`p-3 rounded-xl border text-left transition-all ${
              activeRegister === "diplomatic"
                ? "bg-gradient-to-r from-violet-950/60 to-purple-950/60 border-violet-400 shadow-glow-violet text-white"
                : "bg-surface-muted/60 hover:bg-white/5 border-white/5 text-gray-300 hover:text-white"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold flex items-center gap-1.5 text-violet-300">
                <Globe className="w-3.5 h-3.5" />
                Diplomatic & Polite
              </span>
              {activeRegister === "diplomatic" && <Check className="w-3.5 h-3.5 text-violet-400" />}
            </div>
            <p className="text-[11px] text-gray-400 line-clamp-2">
              {registerTranslations.diplomatic}
            </p>
          </button>
        </div>
      </div>

      {/* 3. Detected Cultural Idioms & Expressions */}
      {idiomsDetected.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              Detected Cultural Idioms & Expressions ({idiomsDetected.length}):
            </span>
            <span className="text-[10px] text-amber-300 font-mono">
              Confidence: {culturalConfidence}%
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {idiomsDetected.map((idiom, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdiomIndex(selectedIdiomIndex === idx ? null : idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-all ${
                  selectedIdiomIndex === idx
                    ? "bg-amber-500/20 border-amber-400/80 text-amber-200 shadow-sm shadow-amber-500/20"
                    : "bg-surface-muted border-white/10 text-gray-300 hover:text-white hover:border-amber-400/40"
                }`}
              >
                <span>💡 {idiom.phrase}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 text-amber-300/80 font-mono">
                  {idiom.category}
                </span>
              </button>
            ))}
          </div>

          {/* Expanded Idiom Breakdown Card */}
          {selectedIdiomIndex !== null && idiomsDetected[selectedIdiomIndex] && (
            <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-amber-400/80 block">
                    Literal Translation:
                  </span>
                  <p className="text-gray-300 font-medium">
                    &ldquo;{idiomsDetected[selectedIdiomIndex].literalTranslation}&rdquo;
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400/80 block">
                    Actual Cultural Meaning:
                  </span>
                  <p className="text-emerald-200 font-medium">
                    {idiomsDetected[selectedIdiomIndex].culturalMeaning}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-500/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-cyan-400/80 block">
                    Target Equivalent Expression:
                  </span>
                  <p className="text-cyan-200 font-semibold">
                    {idiomsDetected[selectedIdiomIndex].targetEquivalent}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-violet-400/80 block">
                    Social Context:
                  </span>
                  <p className="text-gray-300">
                    {idiomsDetected[selectedIdiomIndex].socialContext}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Actionable Cultural Etiquette Tips */}
      {culturalEtiquetteTips.length > 0 && (
        <div className="pt-2 border-t border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className="font-semibold text-gray-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-cyan-400" />
              Cultural Etiquette & Formality Insights:
            </span>
            {culturalEtiquetteTips.length > 1 && (
              <button
                type="button"
                onClick={() => setShowAllTips(!showAllTips)}
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-0.5"
              >
                {showAllTips ? "Show less" : "View all tips"}
                {showAllTips ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>

          <div className="space-y-1">
            {(showAllTips ? culturalEtiquetteTips : culturalEtiquetteTips.slice(0, 1)).map((tip, idx) => (
              <p key={idx} className="text-xs text-gray-300 bg-surface-muted/40 p-2 rounded-lg border border-white/5 leading-relaxed">
                👉 {tip}
              </p>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
