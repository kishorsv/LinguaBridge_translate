import type { ISpeechProvider, TranscriptionResult } from "../SpeechProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { toBcp47 } from "../../../lib/languageMap.ts";
import { toBase64Audio } from "../../../lib/audioUtils.ts";

/**
 * Google Cloud Speech-to-Text (REST v1, API-key auth).
 * Requires: GOOGLE_TRANSLATE_API_KEY (a Google Cloud API key with the
 * Speech-to-Text API enabled) and optionally GOOGLE_CLOUD_PROJECT_ID.
 */

const STT_ENDPOINT = "https://speech.googleapis.com/v1/speech:recognize";

/** Builds a short silent LINEAR16 WAV — used for free/cheap health probes. */
export function createSilenceWavBase64(durationSec: number, sampleRate = 16000): string {
  const numSamples = Math.max(1, Math.floor(sampleRate * durationSec));
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataSize, 40);
  return buffer.toString("base64");
}

export class GoogleSpeechProvider implements ISpeechProvider {
  readonly vendor = "GOOGLE";

  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async transcribe(
    audioData: string | Buffer,
    languageHint = "kn"
  ): Promise<TranscriptionResult> {
    const started = Date.now();
    const base64 = toBase64Audio(audioData);
    if (!base64) {
      throw new ProviderCallError("STT", "GOOGLE", "No audio payload was provided.");
    }

    const body = {
      config: {
        languageCode: toBcp47(languageHint),
        encoding: "WEBM_OPUS",
        model: "latest_long",
        enableAutomaticPunctuation: true,
      },
      audio: { content: base64 },
    };

    let res: Response;
    try {
      res = await fetch(`${STT_ENDPOINT}?key=${encodeURIComponent(this.apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new ProviderCallError("STT", "GOOGLE", "Could not reach the Google Speech-to-Text service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("STT", "GOOGLE", `Google Speech-to-Text rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as {
      results?: Array<{ alternatives?: Array<{ transcript?: string; confidence?: number }> }>;
    };

    const transcript = (data.results ?? [])
      .map((r) => r.alternatives?.[0]?.transcript ?? "")
      .join(" ")
      .trim();
    const confidence = data.results?.[0]?.alternatives?.[0]?.confidence ?? 0.9;

    return {
      text: transcript,
      detectedLanguage: languageHint,
      confidence,
      latencyMs: Date.now() - started,
      provider: "GOOGLE",
    };
  }

  /**
   * REAL health check: runs speech:recognize against 0.2s of synthesized
   * silence. Success proves the key is valid, the API is enabled and the
   * project has quota — not a hard-coded status.
   */
  async healthCheck(): Promise<void> {
    const body = {
      config: { languageCode: "en-US", encoding: "LINEAR16", sampleRateHertz: 16000 },
      audio: { content: createSilenceWavBase64(0.2) },
    };
    let res: Response;
    try {
      res = await fetch(`${STT_ENDPOINT}?key=${encodeURIComponent(this.apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("STT", "GOOGLE", "Could not reach the Google Speech-to-Text service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("STT", "GOOGLE", `Google Speech-to-Text health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
