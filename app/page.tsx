'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mic,
  ArrowRightLeft,
  Sparkles,
  Zap,
  Activity,
  Shield,
  Layers,
  CheckCircle2,
  Headphones,
  Users,
  Video,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';

export default function HomePage() {
  const router = useRouter();
  const [sourceLang, setSourceLang] = useState('kn-IN');
  const [targetLang, setTargetLang] = useState('en-US');
  const [interviewTitle, setInterviewTitle] = useState('Senior Full-Stack Engineer Technical Interview');
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
  };

  const handleStartInterview = async () => {
    setIsStarting(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/realtime/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          interviewTitle,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const sessionId = data.sessionId;

      // Store ephemeral credentials for the room session
      sessionStorage.setItem(`lb_token_${sessionId}`, data.clientToken);
      sessionStorage.setItem(`lb_code_${sessionId}`, data.sessionCode);
      sessionStorage.setItem(`lb_src_${sessionId}`, data.sourceLanguage);
      sessionStorage.setItem(`lb_tgt_${sessionId}`, data.targetLanguage);

      router.push(`/interview/${sessionId}`);
    } catch (err) {
      console.error('Failed to create interview session:', err);
      setErrorMsg(err instanceof Error ? err.message : 'Session initialization failed');
      setIsStarting(false);
    }
  };

  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold shadow-inner">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>True Real-Time Gemini Live Streaming Architecture</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Break Every Language Barrier in{' '}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            Technical Interviews
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
          Zero delay. Continuous microphone streaming to Google Gemini Live with simultaneous interpretation between
          Kannada, English, Hindi, and 12+ international languages.
        </p>
      </div>

      {/* Main Bridge Setup Console */}
      <div className="max-w-2xl mx-auto glass-panel-elevated rounded-3xl p-6 sm:p-8 border border-white/15 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">Interview Bridge Setup</h2>
          </div>
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Ready</span>
          </span>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              Interview Title / Context
            </label>
            <input
              type="text"
              value={interviewTitle}
              onChange={(e) => setInterviewTitle(e.target.value)}
              className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition"
              placeholder="e.g. Senior Frontend Architecture Interview"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Source Language */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Candidate Speaks
              </label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition cursor-pointer"
              >
                {Object.values(SUPPORTED_LANGUAGES).map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.flagEmoji} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Target Language */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Interviewer Hears
                </label>
                <button
                  type="button"
                  onClick={handleSwap}
                  className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
                  title="Swap Languages"
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  <span>Swap</span>
                </button>
              </div>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition cursor-pointer"
              >
                {Object.values(SUPPORTED_LANGUAGES).map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.flagEmoji} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Start Interview Action Button */}
        <button
          onClick={handleStartInterview}
          disabled={isStarting}
          className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold py-4 px-6 rounded-2xl transition duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-amber-500/20 flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <Mic className="w-5 h-5" />
          <span className="text-base tracking-wide">
            {isStarting ? 'Initializing Real-Time Bridge...' : 'START INTERVIEW'}
          </span>
        </button>

        <div className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-3">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> No full recording uploads
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Continuous 16kHz PCM streaming
          </span>
        </div>
      </div>

      {/* Real-time Architecture Walkthrough */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto pt-6">
        <div className="glass-panel rounded-2xl p-6 space-y-3 border border-white/10 shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold">
            1
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Candidate Speaks Kannada</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Microphone audio is converted to 16kHz linear PCM chunks immediately. Streamed directly to backend without buffering.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-3 border border-white/10 shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold">
            2
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Gemini Live Interpretation</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Google Gemini Live understands Kannada nuances and produces English audio chunks instantaneously (&lt;320ms end-to-end).
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-3 border border-white/10 shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
            3
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Interviewer Hears English</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Smooth 24kHz audio output is scheduled gaplessly. Supports instant interruption whenever either speaker talks.
          </p>
        </div>
      </div>
    </div>
  );
}
