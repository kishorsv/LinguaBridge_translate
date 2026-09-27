"use client";

import React, { useState } from "react";
import {
  User,
  Sliders,
  Volume2,
  Mic,
  Shield,
  Trash2,
  Save,
  Check,
  Globe,
  Bell,
  Sparkles,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { SUPPORTED_LANGUAGES, SUPPORTED_VOICES } from "@/lib/languages";

export default function SettingsPage() {
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(1.0);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [reduceAnimations, setReduceAnimations] = useState(false);
  const [retainAudioOptIn, setRetainAudioOptIn] = useState(false);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [purgedSuccess, setPurgedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handlePurgeHistory = async () => {
    if (!confirm("Are you sure you want to permanently delete all translation sessions?")) return;
    try {
      await fetch("/api/session/all", { method: "DELETE" });
      setPurgedSuccess(true);
      setTimeout(() => setPurgedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Platform Settings</h1>
        <p className="text-sm text-gray-400 mt-1">
          Manage your audio parameters, default languages, voice synthesis, and privacy controls.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-sm flex items-center gap-2">
          <Check className="w-4 h-4" />
          Settings successfully updated.
        </div>
      )}

      {purgedSuccess && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-sm flex items-center gap-2">
          <Trash2 className="w-4 h-4" />
          All session history permanently purged.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Profile Section */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            Profile & Language Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                defaultValue="Kishor S V"
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                defaultValue="kishor@linguabridge.ai"
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Default Native Language (Spoken)
              </label>
              <select
                defaultValue="kn"
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-surface text-white">
                    {l.flag} {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Default Target Language (Listener)
              </label>
              <select
                defaultValue="en"
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-surface text-white">
                    {l.flag} {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* 2. Voice & Synthesis Settings */}
        <GlassCard className="p-6 space-y-5">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-violet-400" />
            Neural Voice & Acoustic Synthesis
          </h3>

          <div className="space-y-4">
            {/* Speed slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">Speaking Speed</span>
                <span className="font-mono text-cyan-400">{voiceSpeed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.05"
                value={voiceSpeed}
                onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            {/* Pitch slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">Voice Pitch</span>
                <span className="font-mono text-violet-400">{voicePitch.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.2"
                step="0.05"
                value={voicePitch}
                onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                className="w-full accent-violet-400"
              />
            </div>

            {/* Auto play toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              <div>
                <h4 className="text-sm font-semibold text-white">Auto-Play Translation</h4>
                <p className="text-xs text-gray-400">
                  Automatically synthesize and play voice audio immediately after translation
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoPlayAudio}
                onChange={(e) => setAutoPlayAudio(e.target.checked)}
                className="w-5 h-5 accent-cyan-400 rounded cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* 3. Audio & Accessibility */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Mic className="w-4 h-4 text-cyan-400" />
            Microphone & Accessibility
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-white">Acoustic Echo Cancellation</h4>
                <p className="text-xs text-gray-400">Prevents audio feedback when using external speakers</p>
              </div>
              <input
                type="checkbox"
                checked={noiseSuppression}
                onChange={(e) => setNoiseSuppression(e.target.checked)}
                className="w-5 h-5 accent-cyan-400 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
              <div>
                <h4 className="text-sm font-semibold text-white">Reduce Animations</h4>
                <p className="text-xs text-gray-400">Disable 3D rotation and complex floating effects</p>
              </div>
              <input
                type="checkbox"
                checked={reduceAnimations}
                onChange={(e) => setReduceAnimations(e.target.checked)}
                className="w-5 h-5 accent-cyan-400 rounded cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* 4. Privacy & Data Deletion Controls (Section 25 & 51) */}
        <GlassCard className="p-6 space-y-4 border-red-500/20">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-red-400" />
            Privacy & Data Retention Controls
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-white">Opt-In Audio Recording</h4>
                <p className="text-xs text-gray-400 max-w-md">
                  By default, audio is ephemeral and never saved. Enable only if you wish to store audio snippets for playback.
                </p>
              </div>
              <input
                type="checkbox"
                checked={retainAudioOptIn}
                onChange={(e) => setRetainAudioOptIn(e.target.checked)}
                className="w-5 h-5 accent-red-400 rounded cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-white">Permanently Delete All History</h4>
                <p className="text-xs text-gray-400">
                  Instantly purges all transcripts, practice recordings, and usage logs.
                </p>
              </div>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={handlePurgeHistory}
                className="text-xs"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Delete All Data
              </Button>
            </div>
          </div>
        </GlassCard>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="glow" size="lg" className="font-semibold">
            <Save className="w-4 h-4 mr-2 text-black" />
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}

