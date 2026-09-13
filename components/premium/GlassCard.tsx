import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Frosted glass panel with optional glow + hover lift. Pure CSS, no heavy deps. */
export default function GlassCard({
  children,
  className,
  glow = false,
  hover = true,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        "glass relative overflow-hidden",
        hover && "card-hover",
        glow && "shadow-glow",
        className
      )}
    >
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[130%] -translate-x-1/2 rounded-full bg-electric/15 blur-[80px]"
        />
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
