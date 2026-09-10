"use client";

import React, { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "glass" | "ghost" | "danger" | "glow";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-45 disabled:pointer-events-none active:scale-[0.97] hover:-translate-y-[1px]";

    const variants = {
      primary:
        "bg-brand-gradient text-white shadow-soft hover:shadow-soft-lg",
      secondary:
        "bg-white/8 hover:bg-white/14 text-white border border-white/10 hover:border-white/25 backdrop-blur-md",
      glass:
        "glass-panel text-white hover:border-secondary/40 hover:shadow-glow-cyan",
      ghost:
        "hover:bg-white/6 text-muted hover:text-white",
      danger:
        "bg-danger/15 hover:bg-danger/25 text-danger border border-danger/30",
      glow:
        "bg-secondary text-black font-semibold shadow-glow-cyan hover:shadow-glow-blue",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
      md: "h-10 px-4 text-sm rounded-xl gap-2",
      lg: "h-12 px-6 text-base rounded-2xl gap-2.5",
      icon: "h-10 w-10 p-0 rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";


