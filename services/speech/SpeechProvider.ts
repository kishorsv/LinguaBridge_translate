export interface TranscriptionResult {
  text: string;
  detectedLanguage?: string;
  confidence: number;
  durationSec?: number;
  latencyMs: number;
  provider: string;
}

export interface ISpeechProvider {
  /** Vendor identifier: "GOOGLE" | "OPENAI" | "AZURE" | "DEMO". */
  readonly vendor: string;
  transcribe(
    audioData: string | Buffer,
    languageHint?: string
  ): Promise<TranscriptionResult>;
  /**
   * Real connectivity check against the provider API.
   * Throws ProviderCallError on failure — never returns a hard-coded status.
   */
  healthCheck(): Promise<void>;
}

export class DemoSpeechProvider implements ISpeechProvider {
  readonly vendor = "DEMO";

  /** Demo mode has no external dependency — nothing to verify. */
  async healthCheck(): Promise<void> {}

  async transcribe(
    audioData: string | Buffer,
    languageHint = "kn"
  ): Promise<TranscriptionResult> {
    const startTime = Date.now();
    // Simulate real speech-to-text processing delay
    await new Promise((resolve) => setTimeout(resolve, 380));

    // Realistic speech samples based on language hint
    let text = "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಲು ಸಂತೋಷವಾಗಿದೆ.";
    if (languageHint === "en") {
      text = "Hello, it's a pleasure to meet you.";
    } else if (languageHint === "hi") {
      text = "नमस्ते, आपसे मिलकर बहुत खुशी हुई।";
    }

    return {
      text,
      detectedLanguage: languageHint,
      confidence: 0.97,
      durationSec: 2.8,
      latencyMs: Date.now() - startTime,
      provider: "Demo STT Engine",
    };
  }
}

// Vendor implementations live in ./providers/* — re-exported for compatibility.
// Provider selection/factory lives in lib/config/providers.ts (server-only).
export { GoogleSpeechProvider } from "./providers/GoogleSpeechProvider.ts";
export { OpenAISpeechProvider } from "./providers/OpenAISpeechProvider.ts";
export { AzureSpeechProvider } from "./providers/AzureSpeechProvider.ts";


