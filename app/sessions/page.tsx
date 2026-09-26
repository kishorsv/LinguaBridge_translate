"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  History,
  Volume2,
  Trash2,
  Download,
  Calendar,
  Clock,
  Globe,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { INITIAL_SESSIONS, MockSession } from "@/lib/mockDb";

export default function SessionsPage() {
  const [sessions, setSessions] = useState<MockSession[]>(INITIAL_SESSIONS);
  const [expandedId, setExpandedId] = useState<string | null>(INITIAL_SESSIONS[0]?.id || null);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  useEffect(() => {
    fetch("/api/session/history")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.sessions) {
          setSessions(data.sessions);
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/session/${id}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm("Are you sure you want to permanently delete all translation session history?")) return;
    setIsDeletingAll(true);
    try {
      await fetch("/api/session/all", { method: "DELETE" });
      setSessions([]);
      setExpandedId(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeletingAll(false);
    }
  };

  const handleExport = (sess: MockSession, e: React.MouseEvent) => {
    e.stopPropagation();
    const dataStr =
      "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sess, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `linguabridge_session_${sess.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const playSpeech = (text: string, lang: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = lang === "kn" ? "kn-IN" : "en-US";
    window.speechSynthesis.speak(ut);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Session History</h1>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Review past translation transcripts, export conversation records, or exercise privacy rights.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {sessions.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={handleDeleteAll}
              isLoading={isDeletingAll}
              className="text-xs"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Purge All History
            </Button>
          )}
          <Link href="/translator">
            <Button variant="glow" size="sm" className="text-xs font-semibold">
              New Session
            </Button>
          </Link>
        </div>
      </div>

      {/* Privacy note */}
      <div className="p-3 rounded-xl bg-surface-muted border border-white/5 text-xs text-gray-300 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            Audio files are processed ephemerally. Only text transcripts are saved for your review.
          </span>
        </div>
        <span className="text-[11px] font-mono text-cyan-400">GDPR & CCPA Compliant</span>
      </div>

      {/* Session list */}
      {sessions.length === 0 ? (
        <GlassCard className="p-12 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="text-lg font-semibold text-white">No conversation sessions found</h3>
          <p className="text-sm text-gray-400 max-w-sm mx-auto">
            You have no active or stored sessions. Start a new live translation session now.
          </p>
          <div className="pt-2">
            <Link href="/translator">
              <Button variant="primary" size="sm">
                Start Translating
              </Button>
            </Link>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {sessions.map((sess) => {
            const isExpanded = expandedId === sess.id;
            return (
              <GlassCard
                key={sess.id}
                className="p-5 transition-all cursor-pointer border-white/10 hover:border-cyan-500/30"
                onClick={() => setExpandedId(isExpanded ? null : sess.id)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-bold text-white">{sess.title}</h3>
                      <span className="text-[11px] font-mono uppercase bg-cyan-950/50 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800/40">
                        {sess.sourceLang} &rarr; {sess.targetLang}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 font-mono mt-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {Math.round((sess.durationSec || 600) / 60)} mins
                      </span>
                      <span>&bull;</span>
                      <span>{sess.wordsCount || 340} words</span>
                      <span>&bull;</span>
                      <span className="text-cyan-400">Latency: {sess.latencyAvgMs || 380}ms</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleExport(sess, e)}
                      title="Export transcript as JSON"
                      className="text-xs"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" />
                      Export
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDeleteSession(sess.id, e)}
                      title="Delete session"
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Expanded transcript view */}
                {isExpanded && (
                  <div className="mt-5 pt-4 border-t border-white/10 space-y-3 animate-in fade-in duration-200">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 font-mono">
                      Transcript Feed ({sess.messages?.length || 0} items)
                    </h4>

                    <div className="space-y-3">
                      {sess.messages?.map((m) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-xl bg-background/50 border border-white/5 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between text-gray-400">
                            <span className="font-semibold text-white">{m.speakerName}</span>
                            <span className="font-mono">{m.timestamp}</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                            <div className="p-2.5 rounded-lg bg-surface-muted/40">
                              <span className="text-[10px] text-gray-500 uppercase block mb-1">
                                Spoken Speech
                              </span>
                              <p className="text-gray-200 text-sm">{m.originalText}</p>
                            </div>

                            <div className="p-2.5 rounded-lg bg-cyan-950/20 border border-cyan-500/10">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] text-cyan-400 uppercase">
                                  Translated Speech
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    playSpeech(m.translatedText, m.targetLang);
                                  }}
                                  className="text-cyan-400 hover:text-white"
                                  title="Play translation"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-gray-100 font-medium text-sm">{m.translatedText}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

