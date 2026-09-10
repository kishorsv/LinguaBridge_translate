"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type ConnectionState = "connecting" | "connected" | "demo" | "offline" | "unavailable";

interface HealthPayload {
  status?: string;
  services?: { database?: { status?: string }; realtime?: { status?: string } };
}

/**
 * Real connection state derived from the live /api/health aggregate.
 * Never hard-coded — polls the backend and reflects actual service state.
 */
export function useConnectionStatus(): { state: ConnectionState; label: string } {
  const [state, setState] = useState<ConnectionState>("connecting");

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          setState("unavailable");
          return;
        }
        const data = (await res.json()) as HealthPayload;
        const dbOk = data.services?.database?.status === "operational";
        if (!dbOk) {
          setState("unavailable");
        } else if (data.status === "operational") {
          setState("connected");
        } else if (data.status === "demo_mode") {
          setState("demo");
        } else {
          setState("unavailable");
        }
      } catch {
        if (!cancelled) setState("offline");
      }
    };

    check();
    const interval = window.setInterval(check, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const label =
    state === "connected"
      ? "Connected"
      : state === "demo"
      ? "Connected · Demo"
      : state === "connecting"
      ? "Connecting…"
      : state === "offline"
      ? "Offline"
      : "Service unavailable";

  return { state, label };
}

const dotStyles: Record<ConnectionState, string> = {
  connected: "bg-success",
  demo: "bg-warning",
  connecting: "bg-secondary animate-pulse",
  offline: "bg-danger",
  unavailable: "bg-danger",
};

/** Compact real-time connection indicator (header + sidebar). */
export function ConnectionStatus({ compact = false }: { compact?: boolean }) {
  const { state, label } = useConnectionStatus();
  return (
    <span
      className={cn("flex items-center gap-1.5", compact ? "text-[11px]" : "text-xs")}
      role="status"
      aria-live="polite"
      title={`System status: ${label}`}
    >
      <span className={cn("w-2 h-2 rounded-full shrink-0", dotStyles[state], state === "connected" && "animate-pulse")} aria-hidden />
      {!compact && <span className="font-mono text-gray-300">{label}</span>}
    </span>
  );
}
