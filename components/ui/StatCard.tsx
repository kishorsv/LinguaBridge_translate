"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

/** Smoothly counts from the previous value to `value` (eased, rAF-based). */
export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      previous.current = value;
      return;
    }
    const start = previous.current;
    const end = value;
    const duration = 900;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + (end - start) * eased);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        previous.current = end;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);

  return (
    <span>
      {prefix}
      {display.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

export interface StatCardProps {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  icon: LucideIcon;
  hint?: string;
  tone?: "primary" | "secondary" | "accent" | "success";
}

const toneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  primary: "text-primary bg-primary/10 border-primary/25",
  secondary: "text-secondary bg-secondary/10 border-secondary/25",
  accent: "text-accent bg-accent/10 border-accent/25",
  success: "text-success bg-success/10 border-success/25",
};

/** Dashboard stat card with animated counter, fed by real database values. */
export function StatCard({ label, value, decimals = 0, suffix, prefix, icon: Icon, hint, tone = "secondary" }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel-interactive rounded-2xl p-5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase tracking-wider text-muted">{label}</span>
        <span className={cn("w-8 h-8 rounded-lg border flex items-center justify-center", toneStyles[tone])}>
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div className="text-3xl font-bold text-white font-display tracking-tight">
        <AnimatedNumber value={value} decimals={decimals} suffix={suffix} prefix={prefix} />
      </div>
      {hint && <div className="text-[11px] text-muted font-mono">{hint}</div>}
    </motion.div>
  );
}

/** Animated horizontal score bar (interview results, quality metrics). */
export function ScoreBar({ label, score, showFraction = false }: { label: string; score: number; showFraction?: boolean }) {
  const clamped = Math.max(0, Math.min(100, score));
  return (
    <div className="space-y-1.5" role="meter" aria-valuenow={Math.round(clamped)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-gray-300">{label}</span>
        <span className="font-mono font-bold text-white">
          <AnimatedNumber value={clamped} decimals={0} suffix="%" />
          {showFraction && <span className="text-muted font-normal"> / 100</span>}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/8 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${clamped}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-brand-gradient"
        />
      </div>
    </div>
  );
}
