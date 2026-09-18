/**
 * LinguaBridge — offline phrasebook translation engine.
 *
 * This is deliberately NOT a machine-translation model. It knows every phrase
 * the community interface has been translated into, and rewrites exactly those
 * phrases inside any text you paste. Everything else is passed through
 * untouched and reported honestly via `coverage`.
 *
 * Chaining two lookups (source → English → target) means any pair of supported
 * languages bridges through English using the dictionaries we already ship.
 *
 * Pure and dependency-free: safe in server routes and client components alike.
 */
import {
  DICTIONARIES,
  DEFAULT_LOCALE,
  KEYS,
  getDictionary,
  normalizeLocale,
  type LocaleCode,
} from "./i18n";

/** Phrases containing `{placeholders}` are templates, not literal phrases. */
const PLACEHOLDER = /\{[a-z0-9_]+\}/i;

/** Normalise a phrase so "Events", "events" and "Events." all collide. */
export function normalizePhrase(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?…,;:।]+$/u, "")
    .trim()
    .toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface PhrasebookEntry {
  /** Dictionary key, e.g. `nav.events`. */
  key: string;
  /** English source phrase (may contain `{placeholders}`). */
  en: string;
  /** Localised phrase for the requested locale. */
  value: string;
  /** False when the phrase is a template and therefore not matchable. */
  matchable: boolean;
}

/** Every phrase the interface is translated into, in dictionary order. */
export function phrasebookEntries(locale: LocaleCode): PhrasebookEntry[] {
  const dict = getDictionary(locale);
  return KEYS.map((key) => {
    const en = DICTIONARIES[DEFAULT_LOCALE][key] ?? key;
    const value = typeof dict[key] === "string" ? (dict[key] as string) : en;
    return { key, en, value, matchable: !PLACEHOLDER.test(en) && !PLACEHOLDER.test(value) };
  });
}

/** Phrases that can actually be matched inside free text. */
function matchablePairs(from: LocaleCode, to: LocaleCode): [string, string][] {
  const source = getDictionary(from);
  const target = getDictionary(to);
  const pairs: [string, string][] = [];
  const seen = new Set<string>();

  for (const key of KEYS) {
    const src = source[key];
    const dst = target[key];
    if (typeof src !== "string" || typeof dst !== "string") continue;
    if (!src.trim() || !dst.trim()) continue;
    if (PLACEHOLDER.test(src) || PLACEHOLDER.test(dst)) continue;
    const norm = normalizePhrase(src);
    // Skip no-op pairs (identical text) and keep the first phrasing per source.
    if (!norm || normalizePhrase(dst) === norm || seen.has(norm)) continue;
    seen.add(norm);
    pairs.push([norm, dst]);
  }
  return pairs;
}

interface Matcher {
  /** Global pattern used for rewriting. */
  pattern: RegExp;
  /** Non-global twin used for `.test()` — global regexes are stateful there. */
  test: RegExp;
  map: Map<string, string>;
}

const matcherCache = new Map<string, Matcher | null>();

/**
 * Build (and cache) one big alternation regex over every known source phrase.
 * Longest-first ordering makes multi-word phrases win over their own prefixes.
 */
function matcher(from: LocaleCode, to: LocaleCode): Matcher | null {
  const cacheKey = `${from}>${to}`;
  if (matcherCache.has(cacheKey)) return matcherCache.get(cacheKey) ?? null;

  const pairs = matchablePairs(from, to);
  if (pairs.length === 0) {
    matcherCache.set(cacheKey, null);
    return null;
  }

  const map = new Map<string, string>();
  for (const [src, dst] of pairs) if (!map.has(src)) map.set(src, dst);

  const alternatives = [...map.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");

  let pattern: RegExp;
  let test: RegExp;
  try {
    // Letter/number lookarounds instead of \b — \b does not handle Devanagari
    // or Kannada script boundaries.
    pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternatives})(?![\\p{L}\\p{N}])`, "giu");
    test = new RegExp(pattern.source, "iu");
  } catch {
    // Extremely old engines without Unicode lookbehind support.
    pattern = new RegExp(`(?:${alternatives})`, "gi");
    test = new RegExp(`(?:${alternatives})`, "i");
  }

  const built: Matcher = { pattern, test, map };
  matcherCache.set(cacheKey, built);
  return built;
}

interface PassResult {
  out: string;
  matchedChars: number;
  matched: number;
}

/** Rewrite every recognised phrase in `input`, reporting what it recognised. */
function applyMatcher(m: Matcher, input: string): PassResult {
  let matchedChars = 0;
  let matched = 0;
  const out = input.replace(m.pattern, (found: string) => {
    const replacement = m.map.get(normalizePhrase(found));
    if (replacement === undefined) return found;
    matchedChars += found.length;
    matched += 1;
    return replacement;
  });
  return { out, matchedChars, matched };
}

export interface PhrasebookResult {
  /** Translated text. Unrecognised phrases are left exactly as typed. */
  text: string;
  /** Recognised phrases that were replaced. */
  matched: number;
  /** Lines the phrasebook understood nothing in. */
  unmatched: number;
  /** Share of non-space characters recognised, 0–1. */
  coverage: number;
}

/**
 * Translate `text` from `source` to `target` using the shipped phrasebook.
 * Never throws — unrecognised content is returned unchanged.
 */
export function translatePhrasebook(
  text: string,
  target: LocaleCode,
  source: LocaleCode = DEFAULT_LOCALE
): PhrasebookResult {
  const src = normalizeLocale(source);
  const dst = normalizeLocale(target);
  if (!text.trim() || src === dst) {
    return { text, matched: 0, unmatched: 0, coverage: 0 };
  }

  // Step 1 — bring the input into English (skipped when it already is English).
  let working = text;
  let recognisedChars = 0;
  let matched = 0;
  const toEnglish = src === DEFAULT_LOCALE ? null : matcher(src, DEFAULT_LOCALE);
  if (toEnglish) {
    const pass = applyMatcher(toEnglish, working);
    working = pass.out;
    recognisedChars = pass.matchedChars;
    matched = pass.matched;
  }

  // Step 2 — English into the requested target language.
  const toTarget = matcher(DEFAULT_LOCALE, dst);
  if (toTarget) {
    const pass = applyMatcher(toTarget, working);
    if (src === DEFAULT_LOCALE) {
      recognisedChars = pass.matchedChars;
      matched = pass.matched;
    }
    working = pass.out;
  }

  // Coverage is measured on what the user actually typed, not on intermediate
  // output — that is the only number that honestly describes understanding.
  const typed = text.replace(/\s/g, "").length;
  const coverage = typed ? Math.min(1, recognisedChars / typed) : 0;

  // A line counts as "understood" when the pass over the original text hit it.
  const originalMatcher = src === DEFAULT_LOCALE ? toTarget : toEnglish;
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const unmatched = originalMatcher ? lines.filter((l) => !originalMatcher.test.test(l)).length : lines.length;

  return { text: working, matched, unmatched, coverage };
}