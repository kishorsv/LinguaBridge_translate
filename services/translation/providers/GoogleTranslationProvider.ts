import type { ITranslationProvider, TranslationResult } from "../TranslationProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { decodeHtmlEntities } from "../../../lib/languageMap.ts";

/**
 * Google Cloud Translation (REST v2, API-key auth).
 * Requires: GOOGLE_TRANSLATE_API_KEY (Google Cloud API key with the
 * Cloud Translation API enabled).
 */
export class GoogleTranslationProvider implements ITranslationProvider {
  readonly vendor = "GOOGLE";

  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async translate(
    text: string,
    sourceLang: string,
    targetLang: string
  ): Promise<TranslationResult> {
    const started = Date.now();

    let res: Response;
    try {
      res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(this.apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text, source: sourceLang, target: targetLang, format: "text" }),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "GOOGLE", "Could not reach the Google Cloud Translation service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "GOOGLE", `Google Cloud Translation rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as {
      data?: { translations?: Array<{ translatedText?: string; detectedSourceLanguage?: string }> };
    };
    const translation = data.data?.translations?.[0];
    const translatedText = decodeHtmlEntities(translation?.translatedText ?? "");

    return {
      translatedText,
      sourceLang,
      targetLang,
      detectedSourceLang: translation?.detectedSourceLanguage ?? sourceLang,
      confidence: 0.98,
      latencyMs: Date.now() - started,
      provider: "GOOGLE",
    };
  }

  /** REAL health check: lists supported languages (zero-cost authenticated call). */
  async healthCheck(): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`https://translation.googleapis.com/language/translate/v2/languages?key=${encodeURIComponent(this.apiKey)}&target=en`, {
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "GOOGLE", "Could not reach the Google Cloud Translation service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "GOOGLE", `Google Cloud Translation health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
