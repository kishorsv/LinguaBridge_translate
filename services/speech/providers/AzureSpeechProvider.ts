import type { ISpeechProvider, TranscriptionResult } from "../SpeechProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { toBcp47 } from "../../../lib/languageMap.ts";
import { toBase64Audio } from "../../../lib/audioUtils.ts";

/**
 * Azure Cognitive Services Speech-to-Text (REST v1 conversation endpoint).
 * Requires: AZURE_SPEECH_KEY + AZURE_SPEECH_REGION.
 */
export class AzureSpeechProvider implements ISpeechProvider {
  readonly vendor = "AZURE";

  private readonly apiKey: string;
  private readonly region: string;

  constructor(apiKey: string, region: string) {
    this.apiKey = apiKey;
    this.region = region;
  }

  async transcribe(
    audioData: string | Buffer,
    languageHint = "kn"
  ): Promise<TranscriptionResult> {
    const started = Date.now();
    const base64 = toBase64Audio(audioData);
    if (!base64) {
      throw new ProviderCallError("STT", "AZURE", "No audio payload was provided.");
    }
    const rawBuffer = Buffer.from(base64, "base64");

    const url = `https://${encodeURIComponent(this.region)}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${encodeURIComponent(toBcp47(languageHint))}`;

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": this.apiKey,
          "Content-Type": "audio/webm; codecs=opus",
          Accept: "application/json",
        },
        body: new Uint8Array(rawBuffer),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new ProviderCallError("STT", "AZURE", "Could not reach the Azure Speech service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("STT", "AZURE", `Azure Speech rejected the request (HTTP ${res.status}).`, res.status);
    }

    const data = (await res.json()) as { RecognitionStatus?: string; DisplayText?: string };
    if (data.RecognitionStatus && data.RecognitionStatus !== "Success") {
      throw new ProviderCallError("STT", "AZURE", `Azure could not recognize the audio (${data.RecognitionStatus}).`);
    }

    return {
      text: (data.DisplayText ?? "").replace(/\.$/, "").trim(),
      detectedLanguage: languageHint,
      confidence: 0.93,
      latencyMs: Date.now() - started,
      provider: "AZURE",
    };
  }

  /**
   * REAL health check: exchanges the key for a short-lived STS token.
   * A 200 proves the key and region are valid without consuming STT minutes.
   */
  async healthCheck(): Promise<void> {
    const url = `https://${encodeURIComponent(this.region)}.api.cognitive.microsoft.com/sts/v1.0/issueToken`;
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Ocp-Apim-Subscription-Key": this.apiKey },
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("STT", "AZURE", "Could not reach the Azure Speech service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("STT", "AZURE", `Azure Speech key rejected (HTTP ${res.status}).`, res.status);
    }
    await res.text(); // token discarded — never stored or logged
  }
}
