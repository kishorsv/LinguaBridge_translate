"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { THEMES, THEME_ORDER, type ThemeMode, type ThemeName } from "../../config/theme";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

/** Dropdown theme + mode menu for the header. */
export function ThemeMenu() {
  const { theme, mode, setTheme, setMode, resolvedMode } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const ModeIcon = mode === "system" ? Monitor : resolvedMode === "light" ? Sun : Moon;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Change theme"
        aria-expanded={open}
        className="h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-muted hover:text-white hover:bg-white/8 border border-white/10 transition-all"
      >
        <ModeIcon className="w-4 h-4" aria-hidden />
        <ChevronDown className={cn("w-3 h-3 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-11 z-50 w-60 glass-panel rounded-2xl p-2 shadow-glass"
            role="menu"
          >
            <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-muted">Theme</p>
            {THEME_ORDER.map((name) => {
              const def = THEMES[name];
              const active = name === theme;
              return (
                <button
                  key={name}
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => setTheme(name as ThemeName)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors",
                    active ? "bg-secondary/15 text-white" : "text-gray-300 hover:bg-white/6 hover:text-white"
                  )}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                    style={{ background: `linear-gradient(135deg, ${def.preview.from}, ${def.preview.to})` }}
                    aria-hidden
                  />
                  <span className="flex-1 text-left">{def.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-secondary" aria-hidden />}
                </button>
              );
            })}

            <p className="px-2.5 pt-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-muted">Mode</p>
            <div className="grid grid-cols-3 gap-1 px-1 pb-1">
              {(
                [
                  { value: "dark", icon: Moon, label: "Dark" },
                  { value: "light", icon: Sun, label: "Light" },
                  { value: "system", icon: Monitor, label: "Auto" },
                ] as { value: ThemeMode; icon: typeof Moon; label: string }[]
              ).map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  role="menuitemradio"
                  aria-checked={mode === value}
                  onClick={() => setMode(value)}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 rounded-xl text-[11px] font-medium transition-colors",
                    mode === value ? "bg-secondary/15 text-white" : "text-gray-400 hover:bg-white/6 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Full theme picker grid for the Settings → Appearance tab. */
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3" role="radiogroup" aria-label="Color theme">
      {THEME_ORDER.map((name) => {
        const def = THEMES[name];
        const active = name === theme;
        return (
          <button
            key={name}
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(name as ThemeName)}
            className={cn(
              "group text-left rounded-2xl p-4 border transition-all duration-200 ease-out-expo hover:-translate-y-0.5",
              active
                ? "border-secondary/60 bg-secondary/10 shadow-glow-cyan"
                : "border-white/10 bg-white/4 hover:border-white/25"
            )}
          >
            <div
              className="h-14 rounded-xl mb-3 border border-white/15 relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${def.preview.from}26, ${def.preview.to}1F)` }}
              aria-hidden
            >
              <div
                className="absolute w-10 h-10 rounded-full -left-2 -bottom-4 blur-lg opacity-70"
                style={{ background: def.preview.from }}
              />
              <div
                className="absolute w-12 h-12 rounded-full right-0 -top-5 blur-lg opacity-70"
                style={{ background: def.preview.to }}
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: def.preview.from }} />
                <span className="w-2 h-2 rounded-full" style={{ background: def.preview.to }} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{def.label}</span>
              {active && <Check className="w-4 h-4 text-secondary" aria-hidden />}
            </div>
            <p className="text-[11px] text-muted mt-0.5 leading-snug">{def.description}</p>
          </button>
        );
      })}
    </div>
  );
}

