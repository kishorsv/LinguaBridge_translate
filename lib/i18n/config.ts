/**
 * LinguaBridge — locale registry & shared constants.
 *
 * Dependency-free i18n core, safe to import from BOTH server and client code.
 * Nothing here touches `fs`, so it can be bundled into client components.
 *
 * Adding a language:
 *   1. add its code to `LocaleCode` and an entry to `LOCALES`
 *   2. create `lib/i18n/<code>.ts` exporting a `Dict`
 *   3. register it in the `DICTIONARIES` map in `lib/i18n/index.ts`
 */

export type LocaleCode = "en" | "hi" | "kn";

export interface LocaleMeta {
  code: LocaleCode;
  /** English name — used in API payloads and screen-reader labels. */
  name: string;
  /** Endonym: how the language names itself, so the picker reads natively. */
  nativeName: string;
  /** Two-letter badge shown on the condensed navbar button. */
  short: string;
  /** Endonym for "English" in this language, used by the phrasebook engine. */
  englishName: string;
  /** Text direction. All currently supported locales are LTR; kept for future RTL ones. */
  dir: "ltr" | "rtl";
}

/** Flat, dotted-key dictionary. English is the source of truth for the key set. */
export type Dict = Record<string, string>;

/**
 * Supported UI languages. English is the source of truth — any key missing
 * from another dictionary falls back to English rather than showing a raw key.
 */
export const LOCALES: LocaleMeta[] = [
  { code: "en", name: "English", nativeName: "English", short: "EN", englishName: "English", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", short: "HI", englishName: "English", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", short: "KN", englishName: "English", dir: "ltr" },
];

/** Fallback language, and the language every dictionary key is written in. */
export const DEFAULT_LOCALE: LocaleCode = "en";

/** Cookie the chosen language is persisted in (mirrored to localStorage). */
export const LOCALE_COOKIE = "ts_locale";

/** localStorage key — keeps the choice when cookies are unavailable. */
export const LOCALE_STORAGE_KEY = "ts_locale";

/** One year, matching how other community preferences are persisted. */
export const LOCALE_MAX_AGE = 60 * 60 * 24 * 365;

const CODES: string[] = LOCALES.map((l) => l.code);

/** Type guard for arbitrary (query string / cookie / header) input. */
export function isLocale(value: unknown): value is LocaleCode {
  return typeof value === "string" && CODES.includes(value);
}

/**
 * Coerce anything into a supported locale.
 * Handles full tags such as `hi-IN`, `kn_IN` and casing (`EN`) by looking at
 * the primary subtag, then falls back to DEFAULT_LOCALE.
 */
export function normalizeLocale(value: unknown): LocaleCode {
  if (typeof value !== "string") return DEFAULT_LOCALE;
  const primary = value.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(primary) ? primary : DEFAULT_LOCALE;
}

/** Metadata lookup that always returns a usable record. */
export function localeMeta(code: LocaleCode): LocaleMeta {
  return LOCALES.find((l) => l.code === code) || LOCALES[0];
}

/**
 * Build-time default from `NEXT_PUBLIC_DEFAULT_LOCALE` (must be public to be
 * readable in the browser bundle). Invalid values quietly fall back to English.
 */
export function envDefaultLocale(): LocaleCode {
  return normalizeLocale(process.env.NEXT_PUBLIC_DEFAULT_LOCALE || DEFAULT_LOCALE);
}
