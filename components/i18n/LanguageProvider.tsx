"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LOCALES,
  createTranslator,
  localeMeta,
  persistLocale,
  readStoredLocale,
  type LocaleCode,
  type LocaleMeta,
  type TVars,
} from "@/lib/i18n";

export interface I18nValue {
  locale: LocaleCode;
  meta: LocaleMeta;
  locales: LocaleMeta[];
  setLocale: (code: LocaleCode) => void;
  t: (key: string, vars?: TVars) => string;
  /** True once the stored preference has been applied in the browser. */
  ready: boolean;
}

/**
 * English-only fallback used when a component renders OUTSIDE the provider —
 * notably inside `app/global-error.tsx`, which replaces the root layout
 * entirely. Returning a working value there is far better than throwing and
 * turning one error into two.
 */
const FALLBACK: I18nValue = {
  locale: DEFAULT_LOCALE,
  meta: localeMeta(DEFAULT_LOCALE),
  locales: LOCALES,
  setLocale: () => {},
  t: createTranslator(DEFAULT_LOCALE),
  ready: false,
};

const I18nContext = createContext<I18nValue | null>(null);

/**
 * LanguageProvider — LinguaBridge runtime.
 *
 * Server and first client render both use `initialLocale` (English), then the
 * stored preference is applied in an effect. Doing it that way keeps the pages
 * statically prerenderable and avoids React hydration mismatches; the trade-off
 * is a single frame of English for returning visitors.
 */
export default function LanguageProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: React.ReactNode;
  initialLocale?: LocaleCode;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);
  const [ready, setReady] = useState(false);

  // Apply the visitor's saved choice after mount.
  useEffect(() => {
    const stored = readStoredLocale();
    if (stored !== initialLocale) setLocaleState(stored);
    setReady(true);
    // Runs once: the stored value is the mount-time snapshot by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep <html lang> and <html dir> in sync for a11y, fonts and screen readers.
  useEffect(() => {
    const meta = localeMeta(locale);
    const root = document.documentElement;
    root.lang = locale;
    root.dir = meta.dir;
    root.dataset.locale = locale;
  }, [locale]);

  const setLocale = useCallback((code: LocaleCode) => {
    persistLocale(code);
    setLocaleState(code);
  }, []);

  const t = useMemo(() => createTranslator(locale), [locale]);

  const value = useMemo<I18nValue>(
    () => ({ locale, meta: localeMeta(locale), locales: LOCALES, setLocale, t, ready }),
    [locale, setLocale, t, ready]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Access the active language. Never throws — see FALLBACK above. */
export function useI18n(): I18nValue {
  return useContext(I18nContext) ?? FALLBACK;
}