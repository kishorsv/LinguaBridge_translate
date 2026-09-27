import React from "react";
import { cn } from "@/lib/utils";

/**
 * LinguaBridge brand mark — a bridge of two language nodes joined by a voice
 * waveform. Renders in the active theme colors automatically.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex w-9 h-9", className)} aria-hidden>
      <span className="absolute inset-0 rounded-xl bg-brand-gradient p-[1.5px] shadow-glow-cyan">
        <span className="block w-full h-full rounded-[10.5px] bg-surface" />
      </span>
      <svg viewBox="0 0 36 36" className="absolute inset-0 w-full h-full">
        {/* left node — source language */}
        <circle cx="11" cy="18" r="4.4" fill="none" stroke="rgb(var(--c-secondary))" strokeWidth="2" />
        {/* right node — target language (dashed = translated) */}
        <circle
          cx="25"
          cy="18"
          r="4.4"
          fill="none"
          stroke="rgb(var(--c-accent))"
          strokeWidth="2"
          strokeDasharray="3.4 2.6"
        />
        {/* voice bridge waveform */}
        <path
          d="M16.4 18h1.2m2-3.4v6.8m3-4.8v2.8m3-1.4h.9"
          stroke="rgb(var(--c-primary))"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Full logo lockup (mark + wordmark). */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="flex items-center gap-1.5">
            <span className="font-bold text-[17px] tracking-tight text-white font-display">LinguaBridge</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-secondary/15 text-secondary border border-secondary/30">
              AI
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
