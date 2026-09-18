export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { DEFAULT_LOCALE, normalizeLocale } from "@/lib/i18n";
import { translatePhrasebook } from "@/lib/translate";

/** Guard rail: keeps one request from pinning the server on a huge paste. */
const MAX_CHARS = 5000;

/** Provider request timeout — a slow provider must never hang the page. */
const PROVIDER_TIMEOUT_MS = 15000;

/**
 * Optional LibreTranslate-compatible endpoint. When unset, LinguaBridge runs
 * entirely on the shipped phrasebook, so translation works with zero setup.
 */
function providerUrl(): string {
  return (process.env.TRANSLATE_API_URL || "").trim().replace(/\/+$/, "");
}

/** Reports which engine the next request will use, so the UI can label it. */
export async function GET() {
  const url = providerUrl();
  return NextResponse.json(
    {
      engine: url ? "provider" : "phrasebook",
      provider: url || null,
      maxChars: MAX_CHARS,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

/**
 * Translate text between any two supported locales.
 * Uses the configured provider when present, otherwise the offline phrasebook.
 */
export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body", code: "bad_json" }, { status: 400 });
  }

  const body = (payload || {}) as { text?: unknown; source?: unknown; target?: unknown };
  const text = typeof body.text === "string" ? body.text : "";
  const source = normalizeLocale(body.source ?? DEFAULT_LOCALE);
  const target = normalizeLocale(body.target ?? DEFAULT_LOCALE);

  if (!text.trim()) {
    return NextResponse.json({ error: "Text is required", code: "empty" }, { status: 400 });
  }
  if (text.length > MAX_CHARS) {
    return NextResponse.json(
      { error: `Text exceeds the ${MAX_CHARS} character limit`, code: "too_long" },
      { status: 413 }
    );
  }
  if (source === target) {
    return NextResponse.json(
      { error: "Source and target languages must differ", code: "same_language" },
      { status: 400 }
    );
  }

  const url = providerUrl();
  if (url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (process.env.TRANSLATE_API_KEY) {
        headers.Authorization = `Bearer ${process.env.TRANSLATE_API_KEY}`;
      }
      const res = await fetch(`${url}/translate`, {
        method: "POST",
        headers,
        body: JSON.stringify({ q: text, source, target, format: "text" }),
        signal: controller.signal,
      });
      if (res.ok) {
        const data = (await res.json()) as { translatedText?: unknown };
        if (typeof data.translatedText === "string" && data.translatedText.trim()) {
          return NextResponse.json(
            {
              engine: "provider",
              provider: url,
              source,
              target,
              text: data.translatedText,
              matched: 0,
              unmatched: 0,
              coverage: 1,
            },
            { headers: { "Cache-Control": "no-store" } }
          );
        }
      }
    } catch {
      /* provider unreachable, slow or misconfigured — fall back below */
    } finally {
      clearTimeout(timer);
    }
  }

  const result = translatePhrasebook(text, target, source);
  return NextResponse.json(
    { engine: "phrasebook", provider: null, source, target, ...result },
    { headers: { "Cache-Control": "no-store" } }
  );
}