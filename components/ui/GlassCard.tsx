"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "none" | "cyan" | "blue" | "violet";
  interactive?: boolean;
}

export function GlassCard({
  className,
  glow = "none",
  interactive = false,
  children,
  ...props
}: GlassCardProps) {
  const glowStyles = {
    none: "",
    cyan: "shadow-glow-cyan border-cyan-500/20",
    blue: "shadow-glow-blue border-blue-500/20",
    violet: "shadow-glow-violet border-violet-500/20",
  };

  return (
    <div
      className={cn(
        "rounded-2xl p-6 relative overflow-hidden",
        interactive ? "glass-panel-interactive cursor-pointer" : "glass-panel",
        glowStyles[glow],
        className
      )}
      {...props}
    >
      {/* Subtle top reflection sheen */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      {children}
    </div>
  );
}

