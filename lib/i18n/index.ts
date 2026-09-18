/**
 * LinguaBridge — translation engine.
 *
 * Lookup is a flat dotted-key map with English as the guaranteed fallback, so a
 * partially translated locale degrades gracefully instead of rendering raw keys.
 *
 * Safe in both server and client components (no Node-only imports).
 */
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_MAX_AGE,
  LOCALE_STORAGE_KEY,
  LOCALES,
  envDefaultLocale,
  isLocale,
  localeMeta,
  normalizeLocale,
  type Dict,
  type LocaleCode,
  type LocaleMeta,
} from "./config";
import en from "./en";
import hi from "./hi";
import kn from "./kn";

export {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_MAX_AGE,
  LOCALE_STORAGE_KEY,
  LOCALES,
  envDefaultLocale,
  isLocale,
  localeMeta,
  normalizeLocale,
};
export type { Dict, LocaleCode, LocaleMeta };

/** Placeholder values, e.g. `t("footer.rights", { year: 2026 })`. */
export type TVars = Record<string, string | number>;

/** Every shipped dictionary, keyed by locale code. */
export const DICTIONARIES: Record<LocaleCode, Dict> = { en, hi, kn };

/** English key list — the canonical set every locale is measured against. */
export const KEYS: string[] = Object.keys(en);

/** Human-readable name of a locale in its own language. */
export function localeLabel(code: LocaleCode): string {
  return localeMeta(code).nativeName;
}

/** Dictionary for a locale, always defined (falls back to English). */
export function getDictionary(locale: LocaleCode): Dict {
  return DICTIONARIES[locale] || DICTIONARIES[DEFAULT_LOCALE];
}

/** Replaces `{placeholders}`; unknown placeholders are left untouched. */
function interpolate(template: string, vars?: TVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
  );
}

/**
 * Translate a key. Falls back to English, then to the key itself so a missing
 * string is obvious during development instead of rendering as blank.
 */
export function translate(locale: LocaleCode, key: string, vars?: TVars): string {
  const dict = getDictionary(locale);
  const raw = dict[key] ?? DICTIONARIES[DEFAULT_LOCALE][key] ?? key;
  return interpolate(raw, vars);
}

/** Bind a locale once and reuse the resulting `t` — handy in loops/maps. */
export function createTranslator(locale: LocaleCode) {
  return (key: string, vars?: TVars) => translate(locale, key, vars);
}

/** How complete a locale is, used by the phrasebook/translator page. */
export function localeCoverage(locale: LocaleCode): { translated: number; total: number; percent: number } {
  const dict = getDictionary(locale);
  const total = KEYS.length;
  const translated = KEYS.filter((k) => typeof dict[k] === "string" && dict[k].length > 0).length;
  return { translated, total, percent: total ? Math.round((translated / total) * 100) : 0 };
}

/* ─ Browser persistence ─────────────────────────────────────────
   Both helpers no-op on the server, so they can be imported freely. */

/** Read the raw cookie value without pulling in `next/headers`. */
function cookieLocale(): LocaleCode | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${LOCALE_COOKIE}=`));
  if (!hit) return null;
  const raw = decodeURIComponent(hit.slice(LOCALE_COOKIE.length + 1));
  return isLocale(raw) ? raw : null;
}

/**
 * Resolve the locale to use on the client:
 * cookie (authoritative) → localStorage (fallback) → `NEXT_PUBLIC_DEFAULT_LOCALE`
 * → English. Cookie wins so the choice survives across sub-domains/paths.
 */
export function readStoredLocale(): LocaleCode {
  const fromCookie = cookieLocale();
  if (fromCookie) return fromCookie;
  try {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) return stored;
    }
  } catch {
    /* storage blocked (private mode / embedded webview) — fall through */
  }
  return envDefaultLocale();
}

/** Persist the choice to a first-party cookie AND localStorage. */
export function persistLocale(locale: LocaleCode): void {
  if (typeof document !== "undefined") {
    document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=${LOCALE_MAX_AGE}; samesite=lax`;
  }
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore — the cookie already carries the choice */
  }
}