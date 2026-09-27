import type { ITTSProvider, SynthesisResult } from "../TTSProvider.ts";
import { ProviderCallError } from "../../../lib/providerErrors.ts";
import { toBcp47, escapeXml } from "../../../lib/languageMap.ts";

/**
 * Azure Cognitive Services Text-to-Speech (REST, SSML).
 * Requires: AZURE_SPEECH_KEY + AZURE_SPEECH_REGION.
 */

const AZURE_NEURAL_VOICES: Record<string, string> = {
  "kn-IN": "kn-IN-SapnaNeural",
  "en-US": "en-US-JennyNeural",
  "en-IN": "en-IN-NeerjaNeural",
  "hi-IN": "hi-IN-SwaraNeural",
  "ta-IN": "ta-IN-PallaviNeural",
  "te-IN": "te-IN-ShrutiNeural",
  "ml-IN": "ml-IN-SobhanaNeural",
  "mr-IN": "mr-IN-AarohiNeural",
  "bn-IN": "bn-IN-TanishaaNeural",
  "gu-IN": "gu-IN-DhwaniNeural",
  "pa-IN": "pa-IN-NeerjaNeural",
  "ur-IN": "ur-IN-GulNeural",
  "ja-JP": "ja-JP-NanamiNeural",
  "ko-KR": "ko-KR-SunHiNeural",
  "es-ES": "es-ES-ElviraNeural",
  "fr-FR": "fr-FR-DeniseNeural",
  "de-DE": "de-DE-KatjaNeural",
  "ar-SA": "ar-SA-ZariyahNeural",
};

export class AzureTTSProvider implements ITTSProvider {
  readonly vendor = "AZURE";

  private readonly apiKey: string;
  private readonly region: string;

  constructor(apiKey: string, region: string) {
    this.apiKey = apiKey;
    this.region = region;
  }

  async synthesize(
    text: string,
    voiceId: string,
    languageCode: string
  ): Promise<SynthesisResult> {
    const started = Date.now();
    const locale = toBcp47(languageCode || "en");
    const isExplicitNeural = Boolean(voiceId) && voiceId !== "default" && voiceId.includes("Neural");
    const voiceName = isExplicitNeural ? voiceId : AZURE_NEURAL_VOICES[locale] ?? "en-US-JennyNeural";

    const ssml =
      `<speak version='1.0' xml:lang='${locale}'>` +
      `<voice name='${voiceName}'>${escapeXml(text)}</voice></speak>`;

    let res: Response;
    try {
      res = await fetch(`https://${encodeURIComponent(this.region)}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": this.apiKey,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
          "User-Agent": "LinguaBridgeAI",
        },
        body: ssml,
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new ProviderCallError("TTS", "AZURE", "Could not reach the Azure Speech service.");
    }

    if (!res.ok) {
      throw new ProviderCallError("TTS", "AZURE", `Azure TTS rejected the request (HTTP ${res.status}).`, res.status);
    }

    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      throw new ProviderCallError("TTS", "AZURE", "Azure TTS returned no audio.");
    }
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    return {
      audioBase64: `data:audio/mp3;base64,${base64}`,
      format: "mp3",
      voiceUsed: voiceName,
      latencyMs: Date.now() - started,
      provider: "AZURE",
    };
  }

  /** REAL health check: lists available neural voices (authenticated, free). */
  async healthCheck(): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`https://${encodeURIComponent(this.region)}.tts.speech.microsoft.com/cognitiveservices/voices/list`, {
        headers: { "Ocp-Apim-Subscription-Key": this.apiKey },
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      throw new ProviderCallError("TTS", "AZURE", "Could not reach the Azure Speech service.");
    }
    if (!res.ok) {
      throw new ProviderCallError("TTS", "AZURE", `Azure TTS health check failed (HTTP ${res.status}).`, res.status);
    }
    await res.json().catch(() => undefined);
  }
}
