import type { ITranslationProvider, TranslationResult } from "../TranslationProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";

/**
 * Azure Translator (REST v3).
 * Requires: AZURE_TRANSLATOR_KEY + AZURE_TRANSLATOR_REGION.
 */
export class AzureTranslationProvider implements ITranslationProvider {
  readonly vendor = "AZURE";

  private readonly apiKey: string;
  private readonly region: string;

  constructor(apiKey: string, region: string) {
    this.apiKey = apiKey;
    this.region = region;
  }

  async translate(
    text: string,
    sourceLang: string,
    targetLang: string
  ): Promise<TranslationResult> {
    const started = Date.now();

    const url = new URL("https://api.cognitive.microsofttranslator.com/translate");
    url.searchParams.set("api-version", "3.0");
    url.searchParams.set("to", targetLang);
    if (sourceLang && sourceLang.toLowerCase() !== "auto") {
      url.searchParams.set("from", sourceLang);
    }

    let res: Response;
    try {
      res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": this.apiKey,
          "Ocp-Apim-Subscription-Region": this.region,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([{ Text: text }]),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "AZURE", "Could not reach the Azure Translator service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "AZURE", `Azure Translator rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as Array<{
      detectedLanguage?: { language?: string };
      translations?: Array<{ text?: string; to?: string }>;
    }>;

    const translatedText = data?.[0]?.translations?.[0]?.text ?? "";

    return {
      translatedText,
      sourceLang,
      targetLang,
      detectedSourceLang: data?.[0]?.detectedLanguage?.language ?? sourceLang,
      confidence: 0.97,
      latencyMs: Date.now() - started,
      provider: "AZURE",
    };
  }

  /** REAL health check: translates a 5-character probe sentence. */
  async healthCheck(): Promise<void> {
    const url = new URL("https://api.cognitive.microsofttranslator.com/translate");
    url.searchParams.set("api-version", "3.0");
    url.searchParams.set("to", "es");

    let res: Response;
    try {
      res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": this.apiKey,
          "Ocp-Apim-Subscription-Region": this.region,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([{ Text: "hello" }]),
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "AZURE", "Could not reach the Azure Translator service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "AZURE", `Azure Translator health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
