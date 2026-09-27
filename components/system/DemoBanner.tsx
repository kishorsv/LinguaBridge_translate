"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FlaskConical, ArrowRight, X } from "lucide-react";

/**
 * Global Demo Mode banner (requirement 14).
 * Shown whenever the server reports that live provider credentials are not
 * configured. Disappears automatically once real credentials are configured.
 */
export function DemoBanner() {
  const [demoMode, setDemoMode] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.success && data?.demoMode) {
          setDemoMode(true);
        }
      })
      .catch(() => {
        // Config endpoint unreachable — stay silent, health pages handle errors.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!demoMode || dismissed) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mt-2 mb-2 flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-950/40 px-4 py-2.5 shadow-lg shadow-amber-900/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20">
            <FlaskConical className="w-3.5 h-3.5 text-amber-300" />
          </span>
          <p className="text-xs sm:text-[13px] font-medium text-amber-200 truncate">
            <span className="font-bold tracking-wide">DEMO MODE</span>
            <span className="text-amber-200/70"> — Connect your API provider to enable live translation.</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/providers"
            className="flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
          >
            Configure
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss demo mode banner"
            className="rounded-lg p-1 text-amber-300/60 hover:text-amber-200 hover:bg-amber-500/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
