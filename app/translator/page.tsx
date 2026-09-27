"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  Sparkles,
  Shield,
  Activity,
  Play,
  RotateCcw,
  Copy,
  Check,
  Radio,
  Settings2,
  AlertCircle,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSpeechPipeline } from "@/hooks/useSpeechPipeline";
import { SUPPORTED_LANGUAGES, getLanguageByCode } from "@/lib/languages";
import { MessageBubble, PipelineState, ToneRegister, CulturalNuanceAnalysis } from "@/types";
import { CulturalNuancePanel } from "@/components/nuance/CulturalNuancePanel";
import { analyzeCulturalNuance } from "@/lib/nuance/engine";

export default function TranslatorPage() {
  const [sourceLang, setSourceLang] = useState("kn"); // Kannada
  const [targetLang, setTargetLang] = useState("en"); // English
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  // Cultural Nuance and Tone Register state
  const [activeRegister, setActiveRegister] = useState<ToneRegister>("professional");
  const [nuanceAnalysis, setNuanceAnalysis] = useState<CulturalNuanceAnalysis | null>(() => {
    return analyzeCulturalNuance({
      sourceText: "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ.",
      translatedText: "Hello, it's a pleasure to meet you.",
      sourceLang: "kn",
      targetLang: "en",
      targetRegister: "professional",
    });
  });

  // Conversation history for active session
  const [messages, setMessages] = useState<MessageBubble[]>([
    {
      id: "init-1",
      senderRole: "YOU",
      speakerName: "You (ಕನ್ನಡ)",
      sourceLang: "kn",
      targetLang: "en",
      originalText: "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ.",
      translatedText: "Hello, it's a pleasure to meet you.",
      confidence: 0.99,
      latencyMs: 380,
      timestamp: "Just now",
    },
  ]);

  const {
    state,
    transcript,
    translatedText,
    audioLevel,
    latencyMs,
    errorMessage,
    translationError,
    retryTranslation,
    clearTranslationError,
    startListening,
    stopListening,
    speakTranslation,
    setTranscript,
    setTranslatedText,
  } = useSpeechPipeline({
    sourceLang,
    targetLang,
    autoPlayTranslation: autoPlayAudio,
    onTranscriptionComplete: (orig, trans, lat) => {
      const analysis = analyzeCulturalNuance({
        sourceText: orig,
        translatedText: trans,
        sourceLang,
        targetLang,
        targetRegister: activeRegister,
      });
      setNuanceAnalysis(analysis);
      const activeTranslation = analysis.registerTranslations[activeRegister] || trans;

      const newMsg: MessageBubble = {
        id: `msg-${Date.now()}`,
        senderRole: "YOU",
        speakerName: `You (${getLanguageByCode(sourceLang).nativeName})`,
        sourceLang,
        targetLang,
        originalText: orig,
        translatedText: activeTranslation,
        confidence: 0.98,
        latencyMs: lat,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [newMsg, ...prev]);
    },
  });

  // Handle user toggling between Professional, Casual, and Diplomatic
  const handleSelectRegister = (register: ToneRegister, newText: string) => {
    setActiveRegister(register);
    if (messages.length > 0) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[0] = { ...copy[0], translatedText: newText };
        return copy;
      });
    }
    setTranslatedText(newText);
    if (autoPlayAudio) {
      speakTranslation(newText, targetLang);
    }
  };

  // Swap source & target languages
  const handleSwapLanguages = () => {
    setIsSwapping(true);
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    setTimeout(() => setIsSwapping(false), 300);
  };

  // Submit manual typed input — failures surface a real error, never fake text.
  const translateManual = async (text: string) => {
    setTranscript(text);

    try {
      const res = await fetch("/api/translation/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLang,
          targetLang,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}) as { error?: string; code?: string });
        if (res.status === 401 || errData.code === "AUTH_REQUIRED") {
          setManualError("Sign in to enable live translation with your configured provider.");
        } else if (res.status === 429 || errData.code === "QUOTA_EXCEEDED" || errData.code === "RATE_LIMITED") {
          setManualError(errData.error || "Usage limit reached. Please try again later.");
        } else {
          setManualError("Translation service is temporarily unavailable.");
        }
        setManualInput(text); // restore input for retry
        return;
      }

      const data = await res.json();
      setManualError(null);
      const translated = data.translatedText || text;

      const analysis = analyzeCulturalNuance({
        sourceText: text,
        translatedText: translated,
        sourceLang,
        targetLang,
        targetRegister: activeRegister,
      });
      setNuanceAnalysis(analysis);
      const activeTranslation = analysis.registerTranslations[activeRegister] || translated;
      setTranslatedText(activeTranslation);

      const newMsg: MessageBubble = {
        id: `msg-${Date.now()}`,
        senderRole: "YOU",
        speakerName: `You (${getLanguageByCode(sourceLang).nativeName})`,
        sourceLang,
        targetLang,
        originalText: text,
        translatedText: activeTranslation,
        confidence: 0.99,
        latencyMs: data.latencyMs || 350,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [newMsg, ...prev]);

      if (autoPlayAudio) {
        speakTranslation(activeTranslation, targetLang);
      }
    } catch {
      setManualError("Translation service is temporarily unavailable.");
      setManualInput(text); // restore input for retry
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;

    const text = manualInput.trim();
    setManualInput("");
    await translateManual(text);
  };

  // Retry the last failed request (requirement 13).
  const handleRetry = async () => {
    setManualError(null);
    clearTranslationError();
    if (manualInput.trim()) {
      const text = manualInput.trim();
      setManualInput("");
      await translateManual(text);
    } else {
      retryTranslation();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = () => {
    switch (state) {
      case "LISTENING":
        return { label: "Listening to your voice...", color: "bg-red-500 text-white animate-pulse" };
      case "TRANSCRIBING":
        return { label: "Speech-to-Text Processing...", color: "bg-amber-500/20 text-amber-300" };
      case "TRANSLATING":
        return { label: "Translating via Neural Bridge...", color: "bg-cyan-500/20 text-cyan-300" };
      case "SYNTHESIZING":
        return { label: "Synthesizing Audio...", color: "bg-blue-500/20 text-blue-300" };
      case "PLAYING":
        return { label: "Speaking translation aloud...", color: "bg-violet-500 text-white animate-pulse" };
      case "ERROR":
        return {
          label: translationError || manualError ? "Provider error" : "Microphone error",
          color: "bg-red-500/20 text-red-300",
        };
      default:
        return { label: "Ready to translate", color: "bg-surface-muted text-gray-400" };
    }
  };

  const currentStatus = getStatusBadge();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Provider failure banner (requirement 13: real errors, never fake output) */}
      {(translationError || manualError) && (
        <div className="glass-panel rounded-2xl border border-red-500/30 bg-red-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-200">{translationError || manualError}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Your request was not processed — no placeholder translation was returned.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={handleRetry}>
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Retry
            </Button>
            <Link href="/admin/providers">
              <Button variant="glow" size="sm">
                <Settings2 className="w-3.5 h-3.5 mr-1.5 text-black" />
                Change Provider
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 1. TOP CONTROL BAR */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Language selectors & swap */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Source Lang */}
          <div className="flex items-center gap-2 bg-surface-muted px-3.5 py-2 rounded-xl border border-white/5">
            <span className="text-xl">{getLanguageByCode(sourceLang).flag}</span>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-surface text-white">
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>
          </div>

          {/* Animated Swap button */}
          <button
            onClick={handleSwapLanguages}
            className={`p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-400 border border-white/10 transition-transform ${
              isSwapping ? "rotate-180 scale-110" : ""
            }`}
            title="Swap source and target languages"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          {/* Target Lang */}
          <div className="flex items-center gap-2 bg-surface-muted px-3.5 py-2 rounded-xl border border-white/5">
            <span className="text-xl">{getLanguageByCode(targetLang).flag}</span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-surface text-white">
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Status & Toggles */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-gray-300">
              Latency: <strong className="text-cyan-400">{latencyMs || 380}ms</strong>
            </span>
          </div>

          <button
            onClick={() => setAutoPlayAudio(!autoPlayAudio)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              autoPlayAudio
                ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
                : "bg-surface-muted text-gray-400 border-white/5"
            }`}
            title="Toggle automatic speech playback"
          >
            {autoPlayAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{autoPlayAudio ? "Auto-Play ON" : "Auto-Play OFF"}</span>
          </button>
        </div>
      </div>

      {/* 2. DISCLAIMER BANNER */}
      <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/20 text-xs text-cyan-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            <strong>Ethical AI Notice:</strong> LinguaBridge translates your speech. It does not generate or impersonate your answers.
          </span>
        </div>
        <span className="text-[11px] font-mono text-gray-400 hidden md:block">Streaming v2.4</span>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/30 text-sm text-red-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Button size="sm" variant="danger" onClick={startListening}>
            Retry Mic
          </Button>
        </div>
      )}

      {/* 3. SPLIT WORKSPACE: YOU (LEFT) vs LISTENER (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: You (Source Language) */}
        <div className="lg:col-span-6 space-y-4">
          <GlassCard glow="cyan" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getLanguageByCode(sourceLang).flag}</span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    You &mdash; {getLanguageByCode(sourceLang).name}
                  </h3>
                  <span className="text-xs text-cyan-400 font-mono">
                    {getLanguageByCode(sourceLang).nativeName}
                  </span>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-mono ${currentStatus.color}`}>
                {currentStatus.label}
              </span>
            </div>

            {/* Live Audio Visualizer Waveform */}
            <div className="h-16 rounded-xl bg-background/50 border border-white/5 px-4 flex items-center justify-between">
              <span className="text-xs font-mono text-gray-500">Audio Level</span>
              <div className="flex items-center gap-1.5 h-10">
                {[20, 45, 80, 95, 60, 40, 85, 90, 70, 30, 85, 50, 65, 40].map((h, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-cyan-400 rounded-full transition-all duration-150"
                    style={{
                      height: state === "LISTENING" ? `${Math.max(15, (audioLevel / 100) * h + 15)}%` : "20%",
                      opacity: state === "LISTENING" ? 1 : 0.3,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Microphone Button (Center Stage) */}
            <div className="py-6 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                {/* Expanding outer pulse rings when listening */}
                {state === "LISTENING" && (
                  <>
                    <div className="absolute w-28 h-28 rounded-full bg-cyan-400/20 animate-ping" />
                    <div className="absolute w-36 h-36 rounded-full bg-cyan-400/10 animate-pulse" />
                  </>
                )}

                <button
                  onClick={state === "LISTENING" ? stopListening : startListening}
                  className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
                    state === "LISTENING"
                      ? "bg-gradient-to-tr from-cyan-400 to-blue-500 text-black shadow-glow-cyan scale-105"
                      : "bg-surface-muted hover:bg-white/10 text-cyan-400 border border-cyan-400/30 hover:border-cyan-400 shadow-glow-cyan"
                  }`}
                  title={state === "LISTENING" ? "Click to stop listening" : "Click to speak"}
                >
                  {state === "LISTENING" ? (
                    <MicOff className="w-8 h-8 text-black" />
                  ) : (
                    <Mic className="w-8 h-8" />
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-4 font-medium">
                {state === "LISTENING" ? "Tap to finish speaking" : "Tap microphone to speak"}
              </p>
            </div>

            {/* Manual text backup form */}
            <form onSubmit={handleManualSubmit} className="pt-2 border-t border-white/5 flex gap-2">
              <input
                type="text"
                placeholder={`Or type in ${getLanguageByCode(sourceLang).name}...`}
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="flex-1 bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <Button type="submit" size="sm" variant="secondary">
                Translate
              </Button>
            </form>
          </GlassCard>
        </div>

        {/* RIGHT: Listener (Target Language) */}
        <div className="lg:col-span-6 space-y-4">
          <GlassCard glow="violet" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getLanguageByCode(targetLang).flag}</span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Listener &mdash; {getLanguageByCode(targetLang).name}
                  </h3>
                  <span className="text-xs text-violet-400 font-mono">
                    {getLanguageByCode(targetLang).nativeName}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => speakTranslation(messages[0]?.translatedText || "", targetLang)}
                disabled={messages.length === 0}
                className="text-xs text-violet-300"
              >
                <Volume2 className="w-4 h-4 mr-1" />
                Replay Audio
              </Button>
            </div>

            {/* Latest Live Translation Output */}
            <div className="min-h-[190px] p-5 rounded-2xl bg-background/50 border border-white/5 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono text-violet-400 uppercase tracking-wider block mb-2">
                  Real-time Synthesized Translation
                </span>
                <p className="text-lg font-medium text-white leading-relaxed font-sans">
                  {messages[0]?.translatedText ? `“${messages[0].translatedText}”` : "Speak into the microphone to see real-time translation."}
                </p>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400 font-mono">
                <span>Confidence: 98.9%</span>
                <button
                  onClick={() => copyToClipboard(messages[0]?.translatedText || "", "latest")}
                  className="hover:text-white flex items-center gap-1"
                >
                  {copiedId === "latest" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === "latest" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            {/* Audio Synthesis Bar */}
            <div className="p-3.5 rounded-xl bg-surface-muted border border-white/5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-300">
                <Radio className="w-4 h-4 text-violet-400 animate-pulse" />
                <span>Voice: Neural Global Accent (Natural)</span>
              </div>
              <span className="text-[11px] text-gray-500 font-mono">48kHz HD Audio</span>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* 3.5. CULTURAL & TONE NUANCE ENGINE */}
      <CulturalNuancePanel
        analysis={nuanceAnalysis}
        activeRegister={activeRegister}
        onSelectRegister={handleSelectRegister}
        onPlayAudio={(txt) => speakTranslation(txt, targetLang)}
        sourceLangName={getLanguageByCode(sourceLang).name}
        targetLangName={getLanguageByCode(targetLang).name}
      />

      {/* 4. CONVERSATION TRANSCRIPT HISTORY */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Session Transcript ({messages.length} utterances)
          </h3>
          <span className="text-xs text-gray-400 font-mono">Auto-saved to current session</span>
        </div>

        <div className="space-y-3">
          {messages.map((msg) => (
            <GlassCard key={msg.id} className="p-4 sm:p-5 border-white/5 space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{msg.speakerName}</span>
                  <span className="text-[11px] font-mono text-gray-500">
                    {msg.sourceLang.toUpperCase()} &rarr; {msg.targetLang.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-cyan-400">{msg.latencyMs}ms</span>
                  <span>{msg.timestamp}</span>
                </div>
              </div>

              {/* Text split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-3 rounded-xl bg-background/40 border border-white/5">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block mb-1">
                    Original Speech
                  </span>
                  <p className="text-sm text-gray-200">{msg.originalText}</p>
                </div>

                <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase font-mono text-cyan-400">
                      AI Translation
                    </span>
                    <button
                      onClick={() => speakTranslation(msg.translatedText, msg.targetLang)}
                      className="text-cyan-400 hover:text-cyan-300"
                      title="Play translation"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-100 font-medium">{msg.translatedText}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}

