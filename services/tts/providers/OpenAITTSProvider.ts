import type { ITTSProvider, SynthesisResult } from "../TTSProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";

/**
 * OpenAI Text-to-Speech (tts-1, REST).
 * Requires: OPENAI_API_KEY.
 */
export class OpenAITTSProvider implements ITTSProvider {
  readonly vendor = "OPENAI";

  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async synthesize(
    text: string,
    voiceId: string,
    languageCode: string
  ): Promise<SynthesisResult> {
    const started = Date.now();

    let res: Response;
    try {
      res = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "tts-1",
          voice: voiceId && voiceId !== "default" ? voiceId : "nova",
          input: text,
        }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new ProviderCallError("TTS", "OPENAI", "Could not reach the OpenAI speech service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TTS", "OPENAI", `OpenAI TTS rejected the request (HTTP ${res.status}).`, res.status);
    }

    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    return {
      audioBase64: `data:audio/mp3;base64,${base64}`,
      format: "mp3",
      voiceUsed: voiceId && voiceId !== "default" ? voiceId : "nova",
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
      throw new ProviderCallError("TTS", "OPENAI", "Could not reach the OpenAI API.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TTS", "OPENAI", `OpenAI health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
