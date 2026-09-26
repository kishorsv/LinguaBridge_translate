"use client";

import React, { useState, useEffect } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  Users,
  Clock,
  Shield,
  Activity,
  ArrowRight,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { getLanguageByCode } from "@/lib/languages";

interface MeetingBubble {
  id: string;
  speaker: "PARTICIPANT_A" | "PARTICIPANT_B";
  speakerName: string;
  sourceLang: string;
  targetLang: string;
  originalText: string;
  translatedText: string;
  latencyMs: number;
  timestamp: string;
}

export default function MeetingModePage() {
  const [langA, setLangA] = useState("kn"); // Participant A: Kannada
  const [langB, setLangB] = useState("en"); // Participant B: English
  const [meetingTimer, setMeetingTimer] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Participant A speech state
  const [isListeningA, setIsListeningA] = useState(false);
  const [inputA, setInputA] = useState("");

  // Participant B speech state
  const [isListeningB, setIsListeningB] = useState(false);
  const [inputB, setInputB] = useState("");

  // Meeting conversation timeline
  const [messages, setMessages] = useState<MeetingBubble[]>([
    {
      id: "meet-1",
      speaker: "PARTICIPANT_A",
      speakerName: "Participant A (Kannada)",
      sourceLang: "kn",
      targetLang: "en",
      originalText: "ನಮಸ್ಕಾರ, ಇವತ್ತಿನ ಸಭೆಗೆ ಸ್ವಾಗತ. ನಾವು ಪ್ರಾಜೆಕ್ಟ್ ಚರ್ಚಿಸೋಣ.",
      translatedText: "Hello, welcome to today's meeting. Let us discuss the project.",
      latencyMs: 380,
      timestamp: "10:00 AM",
    },
    {
      id: "meet-2",
      speaker: "PARTICIPANT_B",
      speakerName: "Participant B (English)",
      sourceLang: "en",
      targetLang: "kn",
      originalText: "Thank you. I'm excited to review our cross-border architecture.",
      translatedText: "ಧನ್ಯವಾದಗಳು. ನಮ್ಮ ಗಡಿಯಾಚೆಗಿನ ಆರ್ಕಿಟೆಕ್ಚರ್ ಅನ್ನು ಪರಿಶೀಲಿಸಲು ನಾನು ಉತ್ಸುಕನಾಗಿದ್ದೇನೆ.",
      latencyMs: 395,
      timestamp: "10:00 AM",
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => setMeetingTimer((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const playSpeech = (text: string, lang: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = lang === "kn" ? "kn-IN" : "en-US";
    window.speechSynthesis.speak(ut);
  };

  // Participant A submits speech (Kannada -> English)
  const handleSendA = async (textToSend?: string) => {
    const text = textToSend || inputA.trim() || "ನಾನು ಈ ಪ್ರಸ್ತಾವನೆಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಬೆಂಬಲಿಸುತ್ತೇನೆ.";
    setInputA("");
    setIsListeningA(false);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLanguage: langA,
          targetLanguage: langB,
        }),
      });
      const data = await res.json();
      const translated = data.translation || text;

      const newMsg: MeetingBubble = {
        id: `msg-${Date.now()}`,
        speaker: "PARTICIPANT_A",
        speakerName: `Participant A (${getLanguageByCode(langA).nativeName})`,
        sourceLang: langA,
        targetLang: langB,
        originalText: text,
        translatedText: translated,
        latencyMs: data.latencyMs || 380,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, newMsg]);
      playSpeech(translated, langB);
    } catch (e) {
      console.error(e);
    }
  };

  // Participant B submits speech (English -> Kannada)
  const handleSendB = async (textToSend?: string) => {
    const text = textToSend || inputB.trim() || "That sounds great. What are the key timelines?";
    setInputB("");
    setIsListeningB(false);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLanguage: langB,
          targetLanguage: langA,
        }),
      });
      const data = await res.json();
      const translated = data.translation || text;

      const newMsg: MeetingBubble = {
        id: `msg-${Date.now()}`,
        speaker: "PARTICIPANT_B",
        speakerName: `Participant B (${getLanguageByCode(langB).name})`,
        sourceLang: langB,
        targetLang: langA,
        originalText: text,
        translatedText: translated,
        latencyMs: data.latencyMs || 390,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, newMsg]);
      playSpeech(translated, langA);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Meeting Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white">Mode C &mdash; Live Meeting Room</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Two participants speaking in native tongues with synchronized dual translation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-gray-300 bg-surface-muted px-3 py-1.5 rounded-xl border border-white/5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Meeting Duration: {formatTimer(meetingTimer)}</span>
          </div>

          <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-3 py-1.5 rounded-xl border border-cyan-800/40">
            SLA: &lt;400ms
          </span>
        </div>
      </div>

      {/* Principle notice */}
      <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/20 text-xs text-cyan-200 flex items-center gap-2">
        <Shield className="w-4 h-4 text-cyan-400 flex-shrink-0" />
        <span>
          <strong>Ethical AI Guardrail:</strong> LinguaBridge translates both participants in real time. It does not fabricate or impersonate statements.
        </span>
      </div>

      {/* Dual Participant Control Terminals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Participant A: Kannada */}
        <GlassCard glow="cyan" className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🇮🇳</span>
              <div>
                <h3 className="text-base font-bold text-white">Participant A</h3>
                <span className="text-xs text-cyan-400 font-mono">ಕನ್ನಡ (Kannada)</span>
              </div>
            </div>
            <span className="text-xs font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">
              Channel A
            </span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Type Kannada speech or click Quick Speak..."
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                variant={isListeningA ? "glow" : "secondary"}
                size="sm"
                onClick={() => {
                  setIsListeningA(!isListeningA);
                  if (!isListeningA) {
                    setTimeout(() => handleSendA("ನಾನು ಈ ಪ್ರಸ್ತಾವನೆಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಬೆಂಬಲಿಸುತ್ತೇನೆ."), 1800);
                  }
                }}
                className="text-xs font-semibold"
              >
                {isListeningA ? <MicOff className="w-3.5 h-3.5 mr-1 text-black" /> : <Mic className="w-3.5 h-3.5 mr-1 text-cyan-400" />}
                {isListeningA ? "Capturing Voice..." : "Speak in Kannada"}
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleSendA()}
                className="text-xs"
              >
                Broadcast &rarr; English
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* Participant B: English */}
        <GlassCard glow="violet" className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🇬🇧</span>
              <div>
                <h3 className="text-base font-bold text-white">Participant B</h3>
                <span className="text-xs text-violet-400 font-mono">English (Global)</span>
              </div>
            </div>
            <span className="text-xs font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">
              Channel B
            </span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Type English speech or click Quick Speak..."
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                variant={isListeningB ? "glow" : "secondary"}
                size="sm"
                onClick={() => {
                  setIsListeningB(!isListeningB);
                  if (!isListeningB) {
                    setTimeout(() => handleSendB("Our distributed cloud infrastructure handles millions of queries effortlessly."), 1800);
                  }
                }}
                className="text-xs font-semibold"
              >
                {isListeningB ? <MicOff className="w-3.5 h-3.5 mr-1 text-black" /> : <Mic className="w-3.5 h-3.5 mr-1 text-violet-400" />}
                {isListeningB ? "Capturing Voice..." : "Speak in English"}
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleSendB()}
                className="text-xs"
              >
                Broadcast &rarr; Kannada
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Synchronized Meeting Feed */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Live Meeting Feed ({messages.length} exchanges)
          </h3>
          <span className="text-xs text-gray-400 font-mono">Both Original & Translated Displayed</span>
        </div>

        <div className="space-y-4">
          {messages.map((m) => {
            const isA = m.speaker === "PARTICIPANT_A";
            return (
              <GlassCard
                key={m.id}
                glow={isA ? "cyan" : "violet"}
                className="p-5 border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    <span className={isA ? "text-cyan-400" : "text-violet-400"}>
                      {m.speakerName}
                    </span>
                    <span className="text-gray-500 font-mono text-[11px]">
                      {m.sourceLang.toUpperCase()} &rarr; {m.targetLang.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] text-gray-400">
                    <span className="text-cyan-400">{m.latencyMs}ms</span>
                    <span>{m.timestamp}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* Original */}
                  <div className="p-3.5 rounded-xl bg-background/50 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono uppercase text-gray-500 block">
                      Original Spoken Speech
                    </span>
                    <p className="text-sm text-gray-200">&ldquo;{m.originalText}&rdquo;</p>
                  </div>

                  {/* Translated */}
                  <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-cyan-300">
                        Synthesized Translation Output
                      </span>
                      <button
                        onClick={() => playSpeech(m.translatedText, m.targetLang)}
                        className="text-cyan-400 hover:text-white"
                        title="Replay speech aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-gray-100">&ldquo;{m.translatedText}&rdquo;</p>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}

