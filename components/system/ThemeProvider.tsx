"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  MODE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEMES,
  isThemeMode,
  isThemeName,
  resolveVariant,
  variantToCssVars,
  type ThemeMode,
  type ThemeName,
  type ThemeVariant,
} from "../../config/theme";

interface ThemeContextValue {
  theme: ThemeName;
  mode: ThemeMode;
  resolvedMode: "dark" | "light";
  variant: ThemeVariant;
  reducedMotion: boolean;
  setTheme: (theme: ThemeName) => void;
  setMode: (mode: ThemeMode) => void;
  setReducedMotion: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const REDUCED_MOTION_KEY = "lb-reduced-motion";

function persist(theme: ThemeName, mode: ThemeMode, reducedMotion: boolean): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
    localStorage.setItem(REDUCED_MOTION_KEY, String(reducedMotion));
  } catch {
    // storage unavailable — session-only theming
  }

  // Persist to the database for signed-in users (fire-and-forget).
  fetch("/api/settings/theme", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ theme, themeMode: mode, reducedMotion }),
  }).catch(() => {
    // offline / guest — localStorage already holds the preference
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>("midnight");
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [reducedMotion, setReducedMotionState] = useState(false);
  const [systemDark, setSystemDark] = useState(true);

  // Restore local preferences + track the system preference.
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const storedMode = localStorage.getItem(MODE_STORAGE_KEY);
      if (isThemeName(storedTheme)) setThemeState(storedTheme);
      if (isThemeMode(storedMode)) setModeState(storedMode);

      const prefersReduced =
        localStorage.getItem(REDUCED_MOTION_KEY) === "true" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setReducedMotionState(prefersReduced);
    } catch {
      // ignore
    }

    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(darkQuery.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    darkQuery.addEventListener?.("change", onChange);
    return () => darkQuery.removeEventListener?.("change", onChange);
  }, []);

  // Signed-in users: the database preference wins over localStorage.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.authenticated || !data?.user?.preferences) return;
        const prefs = data.user.preferences;
        if (isThemeName(prefs.theme)) setThemeState(prefs.theme);
        if (isThemeMode(prefs.themeMode)) setModeState(prefs.themeMode);
        if (typeof prefs.reducedMotion === "boolean") setReducedMotionState(prefs.reducedMotion);
      })
      .catch(() => {
        // guest or offline — local prefs remain
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply tokens to <html>.
  useEffect(() => {
    const resolved = mode === "system" ? (systemDark ? "dark" : "light") : mode;
    const root = document.documentElement;
    root.classList.add("theme-anim");
    root.dataset.theme = theme;
    root.dataset.mode = resolved;
    root.dataset.reducedMotion = String(reducedMotion);

    const vars = variantToCssVars(resolveVariant(theme, resolved));
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }

    const timeout = window.setTimeout(() => root.classList.remove("theme-anim"), 420);
    return () => window.clearTimeout(timeout);
  }, [theme, mode, systemDark, reducedMotion]);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    persist(next, mode, reducedMotion);
  }, [mode, reducedMotion]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    persist(theme, next, reducedMotion);
  }, [theme, reducedMotion]);

  const setReducedMotion = useCallback((next: boolean) => {
    setReducedMotionState(next);
    persist(theme, mode, next);
  }, [theme, mode]);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved = mode === "system" ? (systemDark ? "dark" : "light") : mode;
    return {
      theme,
      mode,
      resolvedMode: resolved,
      variant: resolveVariant(theme, resolved),
      reducedMotion,
      setTheme,
      setMode,
      setReducedMotion,
    };
  }, [theme, mode, systemDark, reducedMotion, setTheme, setMode, setReducedMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** Convenience for pages listing selectable themes. */
export { THEMES };
