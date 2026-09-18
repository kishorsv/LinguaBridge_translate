export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import {
  KEYS,
  LOCALES,
  envDefaultLocale,
  getDictionary,
  localeCoverage,
  normalizeLocale,
} from "@/lib/i18n";

/**
 * Public LinguaBridge locale catalogue.
 *
 * GET                  → supported languages + the build-time default
 * GET ?locale=hi       → that language's dictionary and coverage stats
 *
 * The dictionary endpoint is what lets external tools (and the translator page)
 * fetch translations without bundling every locale.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const requested = url.searchParams.get("locale");

  const body: Record<string, unknown> = {
    default: envDefaultLocale(),
    locales: LOCALES.map((l) => ({
      code: l.code,
      name: l.name,
      nativeName: l.nativeName,
      dir: l.dir,
      coverage: localeCoverage(l.code),
    })),
  };

  if (requested) {
    const locale = normalizeLocale(requested);
    body.locale = locale;
    body.coverage = localeCoverage(locale);
    body.keys = KEYS;
    body.dictionary = getDictionary(locale);
  }

  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=600" },
  });
}