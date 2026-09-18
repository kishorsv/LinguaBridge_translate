"use client";

import { useI18n } from "./LanguageProvider";
import type { TVars } from "@/lib/i18n";

/**
 * Inline translated string.
 *
 * Exists so SERVER components can render translated copy without becoming
 * client components: `<T k="nav.events" />`. Client components should call
 * `useI18n().t(...)` directly instead.
 */
export default function T({ k, vars }: { k: string; vars?: TVars }) {
  const { t } = useI18n();
  return <>{t(k, vars)}</>;
}