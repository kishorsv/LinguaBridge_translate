"use client";

import React from "react";
import { cn } from "@/lib/utils";

/** Shimmering skeleton placeholder — never leave async UI blank. */
export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return <div aria-hidden className={cn("skeleton", className)} style={style} />;
}

/** Skeleton block for a full stat card row. */
export function StatCardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-3">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-3 w-28" />
    </div>
  );
}
