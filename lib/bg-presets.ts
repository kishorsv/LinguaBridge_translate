/**
 * Cinematic background presets — pure data, shared by the background renderer
 * (components/IntelligenceBackground.tsx) and the admin picker UI.
 *
 * Two independent axes let an admin retune the whole site's ambience live:
 *   • style   — the animation engine itself (mesh | waves | aurora | grid | stars)
 *   • palette — hue range, accent and aura colours layered on top
 *
 * Admin-switchable live via Admin → Site Settings (no rebuild required).
 */

/** Animation engine used by the background renderer. */
export type BgStyle = "mesh" | "waves" | "aurora" | "grid" | "stars" | "layers";

export interface BgPreset {
  /** Human label shown in the admin swatch. */
  label: string;
  /** One-line description (tooltip). */
  blurb: string;
  /** Which animation engine to render. */
  style: BgStyle;
  /** Hue range (HSL degrees) for particle/signal colouring. */
  h1: number;
  h2: number;
  /** Accent as "r,g,b" — strokes, links, streams. */
  accent: string;
  /** Aura orb colours as "r,g,b" triples. */
  orbs: readonly [string, string, string];
  /** Faint tech-grid opacity (0–1). */
  grid: number;
}

export const BG_PRESETS = {
  aurora: {
    label: "Aurora Intelligence",
    blurb: "Electric blue + cyan neural mesh — the signature look.",
    style: "mesh",
    h1: 196,
    h2: 226,
    accent: "56,189,248",
    orbs: ["47,123,255", "34,211,238", "96,88,255"],
    grid: 0.6,
  },
  neural: {
    label: "Neural Core",
    blurb: "Pure electric blue, denser mesh.",
    style: "mesh",
    h1: 208,
    h2: 228,
    accent: "96,165,250",
    orbs: ["37,99,235", "59,130,246", "30,64,175"],
    grid: 0.7,
  },
  abyss: {
    label: "Deep Abyss",
    blurb: "Teal + emerald, darker and calmer.",
    style: "mesh",
    h1: 168,
    h2: 196,
    accent: "45,212,191",
    orbs: ["13,148,136", "34,211,238", "20,184,166"],
    grid: 0.5,
  },
  plasma: {
    label: "Plasma Field",
    blurb: "Violet + magenta with high energy.",
    style: "mesh",
    h1: 264,
    h2: 296,
    accent: "167,139,250",
    orbs: ["124,58,237", "192,132,252", "99,102,241"],
    grid: 0.55,
  },
  minimal: {
    label: "Stealth",
    blurb: "Near-monochrome slate for maximum focus.",
    style: "mesh",
    h1: 208,
    h2: 222,
    accent: "148,163,184",
    orbs: ["100,116,139", "148,163,184", "71,85,105"],
    grid: 0.32,
  },

  /* ── Flowing topographic waves ────────────────────────────────── */
  tidal: {
    label: "Tidal Waves",
    blurb: "Layered flowing waves — calm, wide, oceanic.",
    style: "waves",
    h1: 190,
    h2: 210,
    accent: "56,189,248",
    orbs: ["14,116,175", "34,211,238", "56,88,220"],
    grid: 0.22,
  },
  topography: {
    label: "Topography",
    blurb: "Mint contour lines — analytical and quiet.",
    style: "waves",
    h1: 160,
    h2: 186,
    accent: "52,211,153",
    orbs: ["6,120,100", "16,185,129", "20,160,190"],
    grid: 0.18,
  },

  /* ── Aurora ribbons ───────────────────────────────────────────── */
  solaris: {
    label: "Solar Aurora",
    blurb: "Vertical light ribbons drifting like aurora.",
    style: "aurora",
    h1: 186,
    h2: 280,
    accent: "125,211,252",
    orbs: ["34,211,238", "139,92,246", "56,189,248"],
    grid: 0.2,
  },
  polar: {
    label: "Polar Night",
    blurb: "Emerald aurora over a deep polar sky.",
    style: "aurora",
    h1: 150,
    h2: 180,
    accent: "110,231,183",
    orbs: ["16,185,129", "45,212,191", "34,211,238"],
    grid: 0.16,
  },

  /* ── Perspective grid ─────────────────────────────────────────── */
  synth: {
    label: "Synth Grid",
    blurb: "Perspective grid rushing to the horizon.",
    style: "grid",
    h1: 272,
    h2: 300,
    accent: "196,132,252",
    orbs: ["124,58,237", "236,72,153", "99,102,241"],
    grid: 0.12,
  },
  cyberdeck: {
    label: "Cyber Deck",
    blurb: "Cyan perspective grid — engineering console feel.",
    style: "grid",
    h1: 188,
    h2: 200,
    accent: "34,211,238",
    orbs: ["8,145,178", "59,130,246", "6,182,212"],
    grid: 0.12,
  },

  /* ── Drifting constellations ──────────────────────────────────── */
  constellation: {
    label: "Constellation",
    blurb: "Drifting stars linked into constellations.",
    style: "stars",
    h1: 200,
    h2: 220,
    accent: "186,230,253",
    orbs: ["30,64,175", "56,189,248", "148,163,184"],
    grid: 0.14,
  },
  nebula: {
    label: "Nebula Drift",
    blurb: "Deep-space starfield with violet nebula glow.",
    style: "stars",
    h1: 266,
    h2: 300,
    accent: "216,180,254",
    orbs: ["91,33,182", "192,132,252", "56,189,248"],
    grid: 0.14,
  },
  /* ── Volumetric layered light planes (cinematic 2.5D depth) ───── */
  cinematic: {
    label: "Cinematic Depth",
    blurb: "Layered volumetric light planes drifting in deep space — flagship look.",
    style: "layers",
    h1: 214,
    h2: 272,
    accent: "150,205,255",
    orbs: ["37,99,235", "109,90,235", "45,212,238"],
    grid: 0.13,
  },
  aether: {
    label: "Aether Drift",
    blurb: "Airy cyan + violet planes, slow parallax and soft bloom.",
    style: "layers",
    h1: 188,
    h2: 280,
    accent: "165,225,255",
    orbs: ["34,211,238", "139,92,246", "59,130,246"],
    grid: 0.1,
  },

} as const satisfies Record<string, BgPreset>;

export type PresetKey = keyof typeof BG_PRESETS;
export const PRESET_KEYS = Object.keys(BG_PRESETS) as PresetKey[];
export const DEFAULT_PRESET: PresetKey = "aurora";

/** Every animation engine, for the admin UI and CLI listings. */
export const STYLE_KEYS = ["mesh", "waves", "aurora", "grid", "stars", "layers"] as const;

/** Coerce arbitrary admin/env input to a valid preset (never throws). */
export function resolvePreset(raw?: string | null): PresetKey {
  const k = String(raw || "").toLowerCase().trim() as PresetKey;
  return PRESET_KEYS.includes(k) ? k : DEFAULT_PRESET;
}

/**
 * Optional engine override — lets an admin keep a palette but swap the animation
 * (e.g. the "Neural Core" colours rendered as flowing waves).
 * Returns "" when unset/invalid, meaning "use the preset's own style".
 */
export function resolveStyle(raw?: string | null): BgStyle | "" {
  const k = String(raw || "").toLowerCase().trim();
  return (STYLE_KEYS as readonly string[]).includes(k) ? (k as BgStyle) : "";
}

/** CSS gradient used for the admin swatch buttons. */
export function presetSwatch(k: PresetKey): string {
  const p = BG_PRESETS[k];
  return `radial-gradient(circle at 28% 30%, rgba(${p.orbs[0]},0.95), transparent 62%), radial-gradient(circle at 76% 74%, rgba(${p.orbs[1]},0.85), transparent 60%), linear-gradient(135deg, #04060e, rgba(${p.orbs[2]},0.75))`;
}