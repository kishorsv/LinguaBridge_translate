import { AIProvider, ProviderHealth } from './ai-provider';
import { buildInterpreterSystemInstruction, getLanguage } from '../languages';

export interface GeminiLiveSetupConfig {
  sourceLanguage: string;
  targetLanguage: string;
  voiceName?: string;
}

export class GeminiLiveProvider implements AIProvider {
  public readonly name = 'GeminiLiveProvider';
  public readonly type = 'REALTIME_AUDIO' as const;

  private apiKey: string | undefined;
  private model: string;
  private baseUrl = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent';

  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY;
    this.model = process.env.GOOGLE_GEMINI_LIVE_MODEL || 'models/gemini-2.0-flash-exp';
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  public getWebSocketUrl(): string {
    if (!this.apiKey) {
      throw new Error('GOOGLE_AI_API_KEY is not configured on the server');
    }
    return `${this.baseUrl}?key=${this.apiKey}`;
  }

  public getModelName(): string {
    return this.model;
  }

  /**
   * Generates initial Gemini Live Setup message for the WebSocket handshake.
   */
  public createSetupMessage(config: GeminiLiveSetupConfig) {
    const targetLang = getLanguage(config.targetLanguage);
    const voice = config.voiceName || targetLang.geminiVoice || 'Puck';
    const systemPrompt = buildInterpreterSystemInstruction(config.sourceLanguage, config.targetLanguage);

    return {
      setup: {
        model: this.model,
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voice,
              },
            },
          },
        },
        systemInstruction: {
          parts: [
            {
              text: systemPrompt,
            },
          ],
        },
      },
    };
  }

  /**
   * Formats a raw PCM 16kHz chunk into Gemini Live realtimeInput format.
   */
  public createRealtimeAudioChunkMessage(base64PcmData: string) {
    return {
      realtimeInput: {
        mediaChunks: [
          {
            mimeType: 'audio/pcm;rate=16000',
            data: base64PcmData,
          },
        ],
      },
    };
  }

  /**
   * Formats client content message (e.g. for text injection or turn notifications).
   */
  public createClientTextMessage(text: string) {
    return {
      clientContent: {
        turns: [
          {
            role: 'user',
            parts: [{ text }],
          },
        ],
        turnComplete: true,
      },
    };
  }

  public async checkHealth(): Promise<ProviderHealth> {
    const startTime = Date.now();
    if (!this.isConfigured()) {
      return {
        providerName: 'Google Gemini Live',
        configured: false,
        status: 'NOT_CONFIGURED',
        model: this.model,
        lastChecked: new Date().toISOString(),
      };
    }

    try {
      // Test REST connection to the Gemini API endpoint
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${this.apiKey}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      const latencyMs = Date.now() - startTime;

      if (response.ok) {
        return {
          providerName: 'Google Gemini Live',
          configured: true,
          status: 'CONNECTED',
          model: this.model,
          latencyMs,
          lastChecked: new Date().toISOString(),
        };
      } else {
        const errorData = await response.json().catch(() => ({}));
        return {
          providerName: 'Google Gemini Live',
          configured: true,
          status: response.status === 400 || response.status === 403 ? 'INVALID' : 'CONNECTION_FAILED',
          model: this.model,
          latencyMs,
          lastChecked: new Date().toISOString(),
          errorMessage: errorData.error?.message || `HTTP ${response.status}`,
        };
      }
    } catch (err) {
      return {
        providerName: 'Google Gemini Live',
        configured: true,
        status: 'CONNECTION_FAILED',
        model: this.model,
        lastChecked: new Date().toISOString(),
        errorMessage: err instanceof Error ? err.message : 'Unknown network failure',
      };
    }
  }
}
