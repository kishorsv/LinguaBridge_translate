/**
 * LinguaBridge AI — centralized design token system.
 * Every color on the site flows from here through CSS variables
 * (see app/globals.css + tailwind.config.ts). Changing a theme's
 * tokens restyles the entire product — no component edits required.
 */

export type ThemeName = "midnight" | "arctic" | "emerald" | "violet" | "sunset";
export type ThemeMode = "dark" | "light" | "system";

export interface ThemeVariant {
  /** Page background */
  bg: string;
  /** Card / panel surface */
  surface: string;
  /** Slightly raised surface (inputs, hovers) */
  surfaceMuted: string;
  primary: string;
  secondary: string;
  accent: string;
  /** Main text (the "white" role) */
  text: string;
  /** Secondary text (the "gray-400" role) */
  muted: string;
  success: string;
  warning: string;
  danger: string;
  isDark: boolean;
}

export interface ThemeDefinition {
  name: ThemeName;
  label: string;
  description: string;
  preview: { from: string; to: string };
  defaultMode: Exclude<ThemeMode, "system">;
  dark: ThemeVariant;
  light: ThemeVariant;
}

export const THEMES: Record<ThemeName, ThemeDefinition> = {
  midnight: {
    name: "midnight",
    label: "Midnight AI",
    description: "Deep-space indigo with electric cyan. The signature LinguaBridge look.",
    preview: { from: "#6C63FF", to: "#00D9FF" },
    defaultMode: "dark",
    dark: {
      bg: "#05070D",
      surface: "#0B1020",
      surfaceMuted: "#141B30",
      primary: "#6C63FF",
      secondary: "#00D9FF",
      accent: "#8B5CF6",
      text: "#FFFFFF",
      muted: "#94A3B8",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      isDark: true,
    },
    light: {
      bg: "#F7FAFC",
      surface: "#FFFFFF",
      surfaceMuted: "#EEF2F7",
      primary: "#5B52F0",
      secondary: "#0891B2",
      accent: "#7C3AED",
      text: "#0F172A",
      muted: "#64748B",
      success: "#059669",
      warning: "#D97706",
      danger: "#DC2626",
      isDark: false,
    },
  },
  arctic: {
    name: "arctic",
    label: "Arctic",
    description: "Clean, bright and corporate. Daylight-optimized productivity.",
    preview: { from: "#2563EB", to: "#06B6D4" },
    defaultMode: "light",
    light: {
      bg: "#F7FAFC",
      surface: "#FFFFFF",
      surfaceMuted: "#EEF2F7",
      primary: "#2563EB",
      secondary: "#0891B2",
      accent: "#4F46E5",
      text: "#0F172A",
      muted: "#64748B",
      success: "#059669",
      warning: "#D97706",
      danger: "#DC2626",
      isDark: false,
    },
    dark: {
      bg: "#080C18",
      surface: "#0D1324",
      surfaceMuted: "#161F38",
      primary: "#60A5FA",
      secondary: "#22D3EE",
      accent: "#818CF8",
      text: "#F8FAFC",
      muted: "#94A3B8",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      isDark: true,
    },
  },
  emerald: {
    name: "emerald",
    label: "Emerald",
    description: "Bio-luminescent green on deep forest black. Calm and organic.",
    preview: { from: "#10B981", to: "#22D3EE" },
    defaultMode: "dark",
    dark: {
      bg: "#04100C",
      surface: "#081A14",
      surfaceMuted: "#0F261D",
      primary: "#10B981",
      secondary: "#22D3EE",
      accent: "#34D399",
      text: "#F8FAFC",
      muted: "#94A3B8",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      isDark: true,
    },
    light: {
      bg: "#ECFDF5",
      surface: "#FFFFFF",
      surfaceMuted: "#E7F6EF",
      primary: "#059669",
      secondary: "#0E7490",
      accent: "#10B981",
      text: "#0F172A",
      muted: "#64748B",
      success: "#059669",
      warning: "#D97706",
      danger: "#DC2626",
      isDark: false,
    },
  },
  violet: {
    name: "violet",
    label: "Violet Cosmos",
    description: "Nebula purples and magenta energy. Bold and expressive.",
    preview: { from: "#A855F7", to: "#EC4899" },
    defaultMode: "dark",
    dark: {
      bg: "#080510",
      surface: "#120B1F",
      surfaceMuted: "#1C1230",
      primary: "#A855F7",
      secondary: "#818CF8",
      accent: "#EC4899",
      text: "#FFFFFF",
      muted: "#A1A1AA",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      isDark: true,
    },
    light: {
      bg: "#FAF5FF",
      surface: "#FFFFFF",
      surfaceMuted: "#F3EBFF",
      primary: "#9333EA",
      secondary: "#6366F1",
      accent: "#DB2777",
      text: "#18181B",
      muted: "#71717A",
      success: "#059669",
      warning: "#D97706",
      danger: "#DC2626",
      isDark: false,
    },
  },
  sunset: {
    name: "sunset",
    label: "Sunset",
    description: "Warm ember oranges over charcoal dusk. Energetic and human.",
    preview: { from: "#F97316", to: "#F43F5E" },
    defaultMode: "dark",
    dark: {
      bg: "#100806",
      surface: "#1A0F0B",
      surfaceMuted: "#271711",
      primary: "#F97316",
      secondary: "#FB7185",
      accent: "#F59E0B",
      text: "#FFFFFF",
      muted: "#A8A29E",
      success: "#34D399",
      warning: "#FBBF24",
      danger: "#F87171",
      isDark: true,
    },
    light: {
      bg: "#FFFBF5",
      surface: "#FFFFFF",
      surfaceMuted: "#FFF3E8",
      primary: "#EA580C",
      secondary: "#E11D48",
      accent: "#D97706",
      text: "#1C1917",
      muted: "#78716C",
      success: "#059669",
      warning: "#D97706",
      danger: "#DC2626",
      isDark: false,
    },
  },
};

export const THEME_ORDER: ThemeName[] = ["midnight", "arctic", "emerald", "violet", "sunset"];

export const THEME_STORAGE_KEY = "lb-theme";
export const MODE_STORAGE_KEY = "lb-theme-mode";

/** Convert "#05070D" -> "5 7 13" (rgb triplet for CSS variables). */
export function hexToRgbTriplet(hex: string): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r} ${g} ${b}`;
}

/** Resolve the concrete variant for a theme + resolved mode. */
export function resolveVariant(theme: ThemeName, mode: "dark" | "light"): ThemeVariant {
  const def = THEMES[theme] ?? THEMES.midnight;
  return mode === "light" ? def.light : def.dark;
}

/** CSS variable map applied to <html> by the ThemeProvider. */
export function variantToCssVars(v: ThemeVariant): Record<string, string> {
  return {
    "--c-bg": hexToRgbTriplet(v.bg),
    "--c-surface": hexToRgbTriplet(v.surface),
    "--c-surface-muted": hexToRgbTriplet(v.surfaceMuted),
    "--c-primary": hexToRgbTriplet(v.primary),
    "--c-secondary": hexToRgbTriplet(v.secondary),
    "--c-accent": hexToRgbTriplet(v.accent),
    "--c-text": hexToRgbTriplet(v.text),
    "--c-muted": hexToRgbTriplet(v.muted),
    "--c-success": hexToRgbTriplet(v.success),
    "--c-warning": hexToRgbTriplet(v.warning),
    "--c-danger": hexToRgbTriplet(v.danger),
    "--c-primary-hex": v.primary,
    "--c-secondary-hex": v.secondary,
    "--c-accent-hex": v.accent,
  };
}

/** Hex accessors for JS-drawn visuals (charts, Three.js). */
export function themeHexes(v: ThemeVariant): { primary: string; secondary: string; accent: string; muted: string } {
  return { primary: v.primary, secondary: v.secondary, accent: v.accent, muted: v.muted };
}

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === "string" && value in THEMES;
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "dark" || value === "light" || value === "system";
}

