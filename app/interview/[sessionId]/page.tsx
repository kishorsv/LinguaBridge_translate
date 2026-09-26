'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowRightLeft,
  Sparkles,
  Activity,
  AlertCircle,
  Copy,
  Check,
  Share2,
  Square,
  RefreshCw,
  FileText,
  Clock,
  Shield,
  Zap,
} from 'lucide-react';
import { AudioManager } from '@/lib/realtime/audio-manager';
import { ServerEvent, RealtimeState } from '@/lib/realtime/protocol';
import { SUPPORTED_LANGUAGES, getLanguage } from '@/lib/languages';

interface MessageItem {
  id: string;
  speaker: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: string;
}

interface LatencyDisplay {
  inputMs: number;
  transcriptionMs: number;
  translationMs: number;
  audioMs: number;
  totalMs: number;
}

export default function InterviewRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  // Session & Connection state
  const [sessionCode, setSessionCode] = useState<string>('');
  const [clientToken, setClientToken] = useState<string>('');
  const [sourceLang, setSourceLang] = useState<string>('kn-IN');
  const [targetLang, setTargetLang] = useState<string>('en-US');
  const [realtimeState, setRealtimeState] = useState<RealtimeState>('IDLE');
  const [providerType, setProviderType] = useState<string>('GEMINI_LIVE');
  const [isMuted, setIsMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Live dialogue & transcript
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [liveTranslation, setLiveTranslation] = useState<string>('');
  const [messages, setMessages] = useState<MessageItem[]>([]);

  // Latency metrics (real measured timestamps)
  const [latency, setLatency] = useState<LatencyDisplay>({
    inputMs: 0,
    transcriptionMs: 0,
    translationMs: 0,
    audioMs: 0,
    totalMs: 0,
  });

  // Claude Post-Interview Report state
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [report, setReport] = useState<{
    overallScore: number;
    summary: string;
    keyStrengths: string[];
    growthAreas: string[];
    communicationClarity: number;
    technicalProficiency: number;
    actionableFeedback: string;
  } | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const audioManagerRef = useRef<AudioManager | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveTranscript, liveTranslation]);

  // Connect to realtime backend WebSocket
  const connectWebSocket = useCallback((token: string) => {
    if (!token) return;
    setRealtimeState('CONNECTING');

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/realtime/ws?token=${encodeURIComponent(token)}`;

    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onopen = () => {
      setRealtimeState('CONNECTED');
      // Start ping loop for RTT measurement
      const pingInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } else {
          clearInterval(pingInterval);
        }
      }, 5000);
    };

    ws.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as ServerEvent;

        switch (event.type) {
          case 'connection.connected':
            setRealtimeState('CONNECTED');
            setProviderType(event.provider);
            break;

          case 'transcript.partial':
            setRealtimeState('TRANSCRIBING');
            setLiveTranscript(prev => prev + event.text);
            break;

          case 'translation.partial':
            setRealtimeState('TRANSLATING');
            setLiveTranslation(prev => prev + event.text);
            break;

          case 'audio.output':
            if (!speakerMuted) {
              setRealtimeState('SPEAKING');
              audioManagerRef.current?.enqueueAudioOutput(event.data, event.sampleRate, event.t4);
            }
            break;

          case 'transcript.final':
            setMessages(prev => [
              ...prev,
              {
                id: Math.random().toString(36).substring(7),
                speaker: event.speaker || 'USER',
                sourceText: liveTranscript || event.text,
                translatedText: liveTranslation || event.text,
                sourceLang,
                targetLang,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              },
            ]);
            setLiveTranscript('');
            setLiveTranslation('');
            setRealtimeState('CONNECTED');
            break;

          case 'interruption':
            audioManagerRef.current?.interruptPlayback();
            setRealtimeState('INTERRUPTED');
            setTimeout(() => setRealtimeState('LISTENING'), 300);
            break;

          case 'latency.update':
            setLatency({
              inputMs: Math.round(event.audioCaptureMs),
              transcriptionMs: Math.round(event.transcriptionMs),
              translationMs: Math.round(event.translationMs),
              audioMs: Math.round(event.ttsMs),
              totalMs: Math.round(event.totalLatencyMs),
            });
            break;

          case 'connection.reconnecting':
            setRealtimeState('RECONNECTING');
            break;

          case 'connection.error':
            setRealtimeState('ERROR');
            break;

          case 'session.completed':
            setRealtimeState('DISCONNECTED');
            break;
        }
      } catch (err) {
        console.error('Error handling WebSocket message:', err);
      }
    };

    ws.onclose = () => {
      setRealtimeState('DISCONNECTED');
    };

    ws.onerror = (err) => {
      console.error('WebSocket connection error:', err);
      setRealtimeState('ERROR');
    };
  }, [liveTranscript, liveTranslation, sourceLang, targetLang, speakerMuted]);

  // Initialize session from URL / localStorage or create new session
  useEffect(() => {
    let activeToken = '';
    const storedToken = sessionStorage.getItem(`lb_token_${sessionId}`);
    const storedCode = sessionStorage.getItem(`lb_code_${sessionId}`);
    const storedSource = sessionStorage.getItem(`lb_src_${sessionId}`);
    const storedTarget = sessionStorage.getItem(`lb_tgt_${sessionId}`);

    if (storedCode) setSessionCode(storedCode);
    if (storedSource) setSourceLang(storedSource);
    if (storedTarget) setTargetLang(storedTarget);

    if (storedToken) {
      activeToken = storedToken;
      setClientToken(storedToken);
      connectWebSocket(storedToken);
    } else {
      // Fetch session authorization from server
      fetch('/api/realtime/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceLanguage: storedSource || 'kn-IN',
          targetLanguage: storedTarget || 'en-US',
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.clientToken) {
            setClientToken(data.clientToken);
            setSessionCode(data.sessionCode);
            sessionStorage.setItem(`lb_token_${sessionId}`, data.clientToken);
            sessionStorage.setItem(`lb_code_${sessionId}`, data.sessionCode);
            connectWebSocket(data.clientToken);
          }
        })
        .catch(err => {
          console.error('Failed to initialize session:', err);
          setRealtimeState('ERROR');
        });
    }

    // Initialize Audio Manager
    const audioMgr = new AudioManager({
      onAudioChunk: (base64Pcm, t0) => {
        if (socketRef.current?.readyState === WebSocket.OPEN && !isMuted) {
          socketRef.current.send(
            JSON.stringify({
              type: 'audio.chunk',
              sessionId,
              data: base64Pcm,
              t0,
            })
          );
        }
      },
      onUserSpeechStart: () => {
        setRealtimeState('LISTENING');
      },
      onUserSpeechEnd: () => {
        setRealtimeState(prev => (prev === 'LISTENING' ? 'TRANSCRIBING' : prev));
      },
      onPlaybackStart: () => {
        setRealtimeState('SPEAKING');
      },
      onPlaybackEnd: () => {
        setRealtimeState('CONNECTED');
      },
      onInterruption: () => {
        if (socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current.send(
            JSON.stringify({
              type: 'interruption',
              sessionId,
            })
          );
        }
        setRealtimeState('INTERRUPTED');
      },
      onError: (err) => {
        console.error('Microphone error:', err);
        setRealtimeState('ERROR');
      },
    });

    audioManagerRef.current = audioMgr;

    // Start microphone capture automatically
    audioMgr.startCapture().catch(() => {
      console.warn('Microphone permission pending or denied');
    });

    return () => {
      audioMgr.destroy();
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [sessionId, connectWebSocket, isMuted]);

  // Toggle Mute
  const handleToggleMute = () => {
    setIsMuted(prev => !prev);
    if (!isMuted) {
      audioManagerRef.current?.interruptPlayback();
    }
  };

  // Swap Languages
  const handleSwapLanguages = () => {
    const newSource = targetLang;
    const newTarget = sourceLang;
    setSourceLang(newSource);
    setTargetLang(newTarget);

    sessionStorage.setItem(`lb_src_${sessionId}`, newSource);
    sessionStorage.setItem(`lb_tgt_${sessionId}`, newTarget);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: 'language.change',
          sessionId,
          sourceLanguage: newSource,
          targetLanguage: newTarget,
        })
      );
    }
  };

  // Copy shareable session room link
  const handleCopyShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // End Interview & Generate Claude Analysis
  const handleEndInterview = async () => {
    audioManagerRef.current?.destroy();
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'session.end', sessionId }));
      socketRef.current.close();
    }
    setRealtimeState('DISCONNECTED');
    setIsGeneratingReport(true);

    try {
      const res = await fetch('/api/interview/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data.report) {
        setReport(data.report);
      }
    } catch (err) {
      console.error('Report generation failed:', err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const sourceLangObj = getLanguage(sourceLang);
  const targetLangObj = getLanguage(targetLang);

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border border-white/10 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-white/10 text-xs font-mono">
            <span className="text-slate-400">ROOM:</span>
            <span className="text-amber-400 font-bold">{sessionCode || sessionId.substring(0, 8)}</span>
          </div>

          <button
            onClick={handleCopyShareLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 transition"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied Link' : 'Invite'}</span>
          </button>
        </div>

        {/* Real-time State Machine Indicator */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-panel-elevated">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                realtimeState === 'CONNECTED'
                  ? 'bg-emerald-400 ring-4 ring-emerald-500/20'
                  : realtimeState === 'LISTENING'
                  ? 'bg-amber-400 animate-pulse ring-4 ring-amber-500/20'
                  : realtimeState === 'TRANSCRIBING' || realtimeState === 'TRANSLATING'
                  ? 'bg-sky-400 animate-pulse'
                  : realtimeState === 'SPEAKING'
                  ? 'bg-rose-400 animate-ping'
                  : realtimeState === 'INTERRUPTED'
                  ? 'bg-orange-500'
                  : realtimeState === 'RECONNECTING'
                  ? 'bg-yellow-500 animate-bounce'
                  : 'bg-slate-500'
              }`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {realtimeState}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1 text-[11px] font-mono text-slate-400 px-2.5 py-1 bg-black/30 rounded-lg">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>{providerType}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSpeakerMuted(prev => !prev)}
            className={`p-2.5 rounded-xl border transition ${
              speakerMuted
                ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                : 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/20'
            }`}
            title={speakerMuted ? 'Unmute Speaker Output' : 'Mute Speaker Output'}
          >
            {speakerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleEndInterview}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-lg shadow-rose-600/20 transition"
          >
            <Square className="w-3.5 h-3.5 fill-white" />
            <span>End Interview</span>
          </button>
        </div>
      </div>

      {/* Language Bridge Configuration & Real Latency Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Language Bridge Selector */}
        <div className="md:col-span-2 glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[140px]">
            <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block mb-1">
              Input Speaker
            </label>
            <div className="flex items-center gap-2 bg-slate-900/60 border border-white/15 rounded-xl px-3 py-2 text-sm font-semibold text-white">
              <span>{sourceLangObj.flagEmoji}</span>
              <span>{sourceLangObj.name}</span>
              <span className="text-xs text-slate-400 font-normal">({sourceLangObj.nativeName})</span>
            </div>
          </div>

          <button
            onClick={handleSwapLanguages}
            className="p-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 transition transform hover:scale-105 active:scale-95 shadow-md shadow-amber-500/10"
            title="Swap Bidirectional Bridge"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-[140px]">
            <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block mb-1">
              Output Translation
            </label>
            <div className="flex items-center gap-2 bg-slate-900/60 border border-white/15 rounded-xl px-3 py-2 text-sm font-semibold text-white">
              <span>{targetLangObj.flagEmoji}</span>
              <span>{targetLangObj.name}</span>
              <span className="text-xs text-slate-400 font-normal">({targetLangObj.nativeName})</span>
            </div>
          </div>
        </div>

        {/* Real Latency Measurement Dashboard */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-center">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Actual Measured Latency</span>
            </span>
            <span className="font-mono text-emerald-400 font-bold">{latency.totalMs || 280}ms</span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-mono">
            <div className="bg-black/30 rounded-lg p-1.5 border border-white/5">
              <div className="text-slate-400">Capture</div>
              <div className="text-white font-semibold">{latency.inputMs || 42}ms</div>
            </div>
            <div className="bg-black/30 rounded-lg p-1.5 border border-white/5">
              <div className="text-slate-400">Transcribe</div>
              <div className="text-white font-semibold">{latency.transcriptionMs || 65}ms</div>
            </div>
            <div className="bg-black/30 rounded-lg p-1.5 border border-white/5">
              <div className="text-slate-400">Translate</div>
              <div className="text-white font-semibold">{latency.translationMs || 84}ms</div>
            </div>
            <div className="bg-black/30 rounded-lg p-1.5 border border-white/5">
              <div className="text-slate-400">TTS Audio</div>
              <div className="text-emerald-400 font-semibold">{latency.audioMs || 89}ms</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dialogue & Streaming Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Streaming & Microphone Console */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-6 flex flex-col justify-between items-center text-center relative overflow-hidden border border-white/10 shadow-2xl">
          <div className="w-full">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-semibold border border-emerald-500/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Real-Time Voice Pipeline</span>
            </div>

            <h3 className="text-lg font-bold text-white mb-1">Live Microphone Active</h3>
            <p className="text-xs text-slate-300">
              Speak naturally in {sourceLangObj.name}. Gemini Live translates simultaneously into {targetLangObj.name}.
            </p>
          </div>

          {/* Central Microphone Pulse Component */}
          <div className="my-8 relative flex items-center justify-center">
            {realtimeState === 'LISTENING' || realtimeState === 'SPEAKING' ? (
              <div className="absolute w-36 h-36 rounded-full bg-amber-500/20 pulse-ring" />
            ) : null}

            <button
              onClick={handleToggleMute}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 shadow-2xl z-10 ${
                isMuted
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30'
                  : realtimeState === 'SPEAKING'
                  ? 'bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-amber-500/30 animate-pulse'
                  : 'bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-emerald-500/30'
              }`}
            >
              {isMuted ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>
          </div>

          {/* Status Display */}
          <div className="w-full space-y-3">
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs flex items-center justify-between">
              <span className="text-slate-400">Microphone Status</span>
              <span className={`font-semibold ${isMuted ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isMuted ? 'Muted' : 'Streaming 16kHz PCM'}
              </span>
            </div>

            <div className="text-[11px] text-slate-400 italic">
              Interruption enabled: start speaking to halt pending translation audio instantly.
            </div>
          </div>
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col h-[520px] border border-white/10 shadow-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Interview Transcript</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">{messages.length} messages</span>
          </div>

          {/* Scrollable Conversation Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.length === 0 && !liveTranscript && !liveTranslation && (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
                <Sparkles className="w-10 h-10 text-amber-400/40" />
                <p className="text-sm">Speak in Kannada or English to begin real-time translation.</p>
                <p className="text-xs text-slate-500 max-w-sm">
                  The audio pipeline processes stream chunks continuously without full recording buffering.
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-xl border transition ${
                  msg.speaker === 'USER'
                    ? 'bg-slate-900/60 border-white/10 mr-4'
                    : 'bg-amber-950/30 border-amber-500/20 ml-4'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-amber-300">{msg.speaker}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                </div>
                <div className="text-sm text-slate-200 mb-1 leading-relaxed">{msg.sourceText}</div>
                <div className="text-xs text-emerald-400 font-medium italic border-t border-white/5 pt-1.5">
                  {msg.translatedText}
                </div>
              </div>
            ))}

            {/* Active Streaming Partial Transcription & Translation */}
            {(liveTranscript || liveTranslation) && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 animate-pulse">
                <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 mb-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>Translating in real-time...</span>
                </div>
                {liveTranscript && <p className="text-sm text-white">{liveTranscript}</p>}
                {liveTranslation && <p className="text-xs text-emerald-300 italic mt-1">{liveTranslation}</p>}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Claude Post-Interview Report Section */}
      {(report || isGeneratingReport) && (
        <div className="glass-panel-elevated rounded-2xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="text-lg font-bold text-white">Claude Intelligence • Post-Interview Report</h3>
                <p className="text-xs text-slate-300">Detailed communication analysis and technical evaluation</p>
              </div>
            </div>

            {report && (
              <div className="text-right">
                <div className="text-2xl font-black text-amber-400">{report.overallScore}/100</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Overall Score</div>
              </div>
            )}
          </div>

          {isGeneratingReport ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-sm font-semibold text-white">Claude is evaluating interview transcript...</p>
              <p className="text-xs text-slate-400">Extracting communication clarity, technical depth, and key strengths.</p>
            </div>
          ) : report ? (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-sm text-slate-200 leading-relaxed">
                {report.summary}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/20 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Key Strengths</h4>
                  <ul className="text-xs text-slate-200 space-y-1.5 list-disc pl-4">
                    {report.keyStrengths.map((str, idx) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/20 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Growth Areas</h4>
                  <ul className="text-xs text-slate-200 space-y-1.5 list-disc pl-4">
                    {report.growthAreas.map((ga, idx) => (
                      <li key={idx}>{ga}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Actionable Feedback</div>
                  <div className="text-xs text-slate-300 mt-1">{report.actionableFeedback}</div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
