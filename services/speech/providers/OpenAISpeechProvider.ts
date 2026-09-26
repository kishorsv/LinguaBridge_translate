import type { ISpeechProvider, TranscriptionResult } from "../SpeechProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { toBase64Audio, estimateAudioSecondsFromBase64 } from "../../../lib/audioUtils.ts";

/**
 * OpenAI Speech-to-Text (Whisper / gpt-4o transcribe models, REST multipart).
 * Requires: OPENAI_API_KEY.
 */
export class OpenAISpeechProvider implements ISpeechProvider {
  readonly vendor = "OPENAI";

  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async transcribe(
    audioData: string | Buffer,
    languageHint?: string
  ): Promise<TranscriptionResult> {
    const started = Date.now();
    const base64 = toBase64Audio(audioData);
    if (!base64) {
      throw new ProviderCallError("STT", "OPENAI", "No audio payload was provided.");
    }

    const rawBuffer = Buffer.from(base64, "base64");
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(rawBuffer)], { type: "audio/webm" });
    formData.append("file", blob, "audio.webm");
    formData.append("model", "whisper-1");
    if (languageHint && languageHint !== "auto") {
      formData.append("language", languageHint);
    }

    let res: Response;
    try {
      res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${this.apiKey}` },
        body: formData,
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new ProviderCallError("STT", "OPENAI", "Could not reach the OpenAI transcription service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("STT", "OPENAI", `OpenAI transcription rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as { text?: string };
    return {
      text: (data.text ?? "").trim(),
      detectedLanguage: languageHint,
      confidence: 0.95,
      durationSec: estimateAudioSecondsFromBase64(base64),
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
      throw new ProviderCallError("STT", "OPENAI", "Could not reach the OpenAI API.");
    }
    if (!res.ok) {
      throw new ProviderCallError("STT", "OPENAI", `OpenAI health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
