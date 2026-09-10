"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

/** Premium empty state with illustration, message and one clear action. */
export function EmptyState({ icon, title, message, actionLabel, actionHref, onAction }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-2xl px-6 py-14 text-center"
      role="status"
    >
      <div className="relative mx-auto w-fit mb-5">
        <div className="absolute inset-0 rounded-2xl bg-brand-gradient-soft blur-xl" aria-hidden />
        <div className="relative w-16 h-16 rounded-2xl bg-surface-muted border border-white/10 flex items-center justify-center text-secondary">
          {icon ?? (
            <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden>
              <circle cx="14" cy="24" r="7" stroke="currentColor" strokeWidth="2.4" />
              <circle cx="34" cy="24" r="7" stroke="currentColor" strokeWidth="2.4" strokeDasharray="4 3" />
              <path d="M21 24h6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
      <h3 className="text-lg font-bold text-white font-display">{title}</h3>
      <p className="text-sm text-muted mt-1.5 max-w-sm mx-auto">{message}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="inline-block mt-6">
          <Button variant="glow" size="md">{actionLabel}</Button>
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <div className="mt-6">
          <Button variant="glow" size="md" onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </motion.div>
  );
}
