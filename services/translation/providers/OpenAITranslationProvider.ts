import type { ITranslationProvider, TranslationResult } from "../TranslationProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";

/**
 * OpenAI Translation via chat completions (gpt-4o-mini).
 * Requires: OPENAI_API_KEY.
 */
export class OpenAITranslationProvider implements ITranslationProvider {
  readonly vendor = "OPENAI";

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
    const prompt = `Translate the following text accurately from ${sourceLang} to ${targetLang}. Preserve tone, nuance, and professional context. Output ONLY the translated text without commentary.\n\nText:\n"${text}"`;

    let res: Response;
    try {
      res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
        }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "OPENAI", "Could not reach the OpenAI API.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "OPENAI", `OpenAI rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const translatedText = data.choices?.[0]?.message?.content?.trim() ?? "";

    return {
      translatedText,
      sourceLang,
      targetLang,
      confidence: 0.99,
      latencyMs: Date.now() - started,
      provider: "OPENAI",
    };
  }

  /** REAL health check: authenticated /v1/models call (key validity probe). */
  async healthCheck(): Promise<void> {
    let res: Response;
    try {
      res = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("TRANSLATION", "OPENAI", "Could not reach the OpenAI API.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TRANSLATION", "OPENAI", `OpenAI health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
