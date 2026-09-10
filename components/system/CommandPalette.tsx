"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Mic,
  LayoutDashboard,
  History,
  Activity,
  Sparkles,
  Settings,
  Palette,
  SunMoon,
  Search,
  CornerDownLeft,
  Globe,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { THEMES, THEME_ORDER } from "../../config/theme";
import { cn } from "@/lib/utils";

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
  run: (ctx: { navigate: (href: string) => void; setTheme: ReturnType<typeof useTheme>["setTheme"] }) => void;
}

/** State + keyboard bindings for the Ctrl+K palette. */
export function useCommandPalette() {
  const router = useRouter();
  const { setTheme, mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      { id: "translate", label: "Start Translation", icon: Mic, group: "Actions", run: ({ navigate }) => navigate("/translator") },
      { id: "interview", label: "Start Interview Practice", icon: Sparkles, group: "Actions", run: ({ navigate }) => navigate("/interview-practice") },
      { id: "meeting", label: "Open Meeting Mode", icon: Globe, group: "Actions", run: ({ navigate }) => navigate("/meeting") },
      { id: "dashboard", label: "Open Dashboard", icon: LayoutDashboard, group: "Navigate", run: ({ navigate }) => navigate("/dashboard") },
      { id: "history", label: "Open History", icon: History, group: "Navigate", run: ({ navigate }) => navigate("/sessions") },
      { id: "analytics", label: "Open Analytics", icon: Activity, group: "Navigate", run: ({ navigate }) => navigate("/analytics") },
      { id: "languages", label: "Browse Languages", icon: Globe, group: "Navigate", run: ({ navigate }) => navigate("/languages") },
      { id: "settings", label: "Open Settings", icon: Settings, group: "Navigate", run: ({ navigate }) => navigate("/settings") },
      { id: "toggle-mode", label: mode === "light" ? "Switch to Dark Mode" : "Switch to Light Mode", icon: SunMoon, group: "Appearance", hint: mode, run: () => setMode(mode === "light" ? "dark" : "light") },
      ...THEME_ORDER.map((name) => ({
        id: `theme-${name}`,
        label: `Theme: ${THEMES[name].label}`,
        icon: Palette,
        group: "Appearance",
        hint: THEMES[name].description.split(".")[0],
        run: ({ setTheme: setT }: { navigate: (href: string) => void; setTheme: typeof setTheme }) => setT(name),
      })),
    ],
    [mode, setMode, setTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [commands, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = useCallback(
    (command: Command | undefined) => {
      if (!command) return;
      close();
      command.run({ navigate: (href) => router.push(href), setTheme });
    },
    [close, router, setTheme]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  const toggle = useCallback(() => setOpen((v) => !v), [setOpen]);

  return { open, toggle, close, query, setQuery, filtered, activeIndex, setActiveIndex, execute, onKeyDown, inputRef, listRef };
}

/** Global Ctrl+K command palette — navigation + theme switching. */
export function CommandPalette() {
  const palette = useCommandPalette();
  const { open, close, query, setQuery, filtered, activeIndex, setActiveIndex, execute, onKeyDown, inputRef } = palette;

  let lastGroup = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg glass-panel rounded-2xl overflow-hidden shadow-glass"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search className="w-4 h-4 text-muted shrink-0" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Type a command or search…"
                aria-label="Search commands"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-muted focus:outline-none"
              />
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white/8 border border-white/10 text-[10px] font-mono text-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
              {filtered.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-muted">No matching commands.</div>
              )}
              {filtered.map((command, index) => {
                const Icon = command.icon;
                const showGroup = command.group !== lastGroup;
                lastGroup = command.group;
                const active = index === activeIndex;
                return (
                  <React.Fragment key={command.id}>
                    {showGroup && (
                      <p className="px-2.5 pt-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-muted">
                        {command.group}
                      </p>
                    )}
                    <button
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => execute(command)}
                      className={cn(
                        "w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm transition-colors",
                        active ? "bg-secondary/15 text-white" : "text-gray-300 hover:bg-white/6"
                      )}
                    >
                      <span
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                          active ? "bg-secondary/25 text-secondary" : "bg-white/6 text-muted"
                        )}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden />
                      </span>
                      <span className="flex-1 text-left font-medium">{command.label}</span>
                      {command.hint && <span className="text-[10px] font-mono text-muted hidden sm:block">{command.hint}</span>}
                      {active && <CornerDownLeft className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden />}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            <div className="px-4 py-2.5 border-t border-white/10 flex items-center gap-4 text-[10px] font-mono text-muted">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-white/8 border border-white/10">↑↓</kbd> navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-white/8 border border-white/10">↵</kbd> select
              </span>
              <span className="ml-auto flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-white/8 border border-white/10">Ctrl K</kbd> palette
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

