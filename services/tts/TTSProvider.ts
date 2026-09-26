export interface SynthesisResult {
  audioBase64?: string;
  audioUrl?: string;
  format: "mp3" | "wav" | "browser_speech";
  voiceUsed: string;
  latencyMs: number;
  provider: string;
}

export interface ITTSProvider {
  /** Vendor identifier: "GOOGLE" | "OPENAI" | "AZURE" | "DEMO". */
  readonly vendor: string;
  synthesize(
    text: string,
    voiceId: string,
    languageCode: string
  ): Promise<SynthesisResult>;
  /**
   * Real connectivity check against the provider API.
   * Throws ProviderCallError on failure — never returns a hard-coded status.
   */
  healthCheck(): Promise<void>;
}

export class DemoTTSProvider implements ITTSProvider {
  readonly vendor = "DEMO";

  /** Demo mode has no external dependency — nothing to verify. */
  async healthCheck(): Promise<void> {}

  async synthesize(
    text: string,
    voiceId: string,
    languageCode: string
  ): Promise<SynthesisResult> {
    const startTime = Date.now();
    // Simulate low latency synthesis
    await new Promise((r) => setTimeout(r, 220));

    return {
      format: "browser_speech",
      voiceUsed: voiceId || `${languageCode}-standard`,
      latencyMs: Date.now() - startTime,
      provider: "LinguaBridge Synthesis Engine",
    };
  }
}

// Vendor implementations live in ./providers/* — re-exported for compatibility.
// Provider selection/factory lives in lib/config/providers.ts (server-only).
export { GoogleTTSProvider } from "./providers/GoogleTTSProvider.ts";
export { OpenAITTSProvider } from "./providers/OpenAITTSProvider.ts";
export { AzureTTSProvider } from "./providers/AzureTTSProvider.ts";


