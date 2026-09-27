import type { ITTSProvider, SynthesisResult } from "../TTSProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { toBcp47 } from "../../../lib/languageMap.ts";

/**
 * Google Cloud Text-to-Speech (REST v1, API-key auth).
 * Requires: GOOGLE_TRANSLATE_API_KEY (Google Cloud API key with the
 * Cloud Text-to-Speech API enabled).
 */
export class GoogleTTSProvider implements ITTSProvider {
  readonly vendor = "GOOGLE";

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

    const languageCodeBcp47 = toBcp47(languageCode || "en");
    const isExplicitVoice = voiceId && voiceId !== "default" && voiceId.includes("-");
    const body = {
      input: { text },
      voice: {
        languageCode: languageCodeBcp47,
        ...(isExplicitVoice ? { name: voiceId } : {}),
      },
      audioConfig: { audioEncoding: "MP3" },
    };

    let res: Response;
    try {
      res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(this.apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new ProviderCallError("TTS", "GOOGLE", "Could not reach the Google Text-to-Speech service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TTS", "GOOGLE", `Google Text-to-Speech rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as { audioContent?: string };
    if (!data.audioContent) {
      throw new ProviderCallError("TTS", "GOOGLE", "Google Text-to-Speech returned no audio.");
    }

    return {
      audioBase64: `data:audio/mp3;base64,${data.audioContent}`,
      format: "mp3",
      voiceUsed: isExplicitVoice ? voiceId : `${languageCodeBcp47}-default`,
      latencyMs: Date.now() - started,
      provider: "GOOGLE",
    };
  }

  /** REAL health check: lists available voices (authenticated, zero synthesis cost). */
  async healthCheck(): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`https://texttospeech.googleapis.com/v1/voices?key=${encodeURIComponent(this.apiKey)}`, {
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("TTS", "GOOGLE", "Could not reach the Google Text-to-Speech service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TTS", "GOOGLE", `Google Text-to-Speech health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
