import { LatencyMonitor } from './latency-monitor';
import { GeminiLiveSession } from './gemini-live';
import { ServerEvent, TranscriptPartialEvent, TranscriptFinalEvent, AudioOutputEvent, InterruptionEvent } from '../../lib/realtime/protocol';
import { prisma } from '../../lib/prisma';

export interface AudioRouterCallbacks {
  sendToClient: (event: ServerEvent) => void;
  onStateChange: (state: string) => void;
}

export class AudioRouter {
  private sessionId: string;
  private sourceLanguage: string;
  private targetLanguage: string;
  private geminiSession: GeminiLiveSession | null = null;
  private latencyMonitor: LatencyMonitor;
  private callbacks: AudioRouterCallbacks;
  private currentSpeaker: string = 'USER';
  private accumulatedOriginalText = '';
  private accumulatedTranslatedText = '';

  constructor(
    sessionId: string,
    sourceLanguage: string,
    targetLanguage: string,
    latencyMonitor: LatencyMonitor,
    callbacks: AudioRouterCallbacks
  ) {
    this.sessionId = sessionId;
    this.sourceLanguage = sourceLanguage;
    this.targetLanguage = targetLanguage;
    this.latencyMonitor = latencyMonitor;
    this.callbacks = callbacks;
  }

  public attachGeminiSession(gemini: GeminiLiveSession): void {
    this.geminiSession = gemini;
  }

  /**
   * Routes an incoming audio chunk from the client to Gemini Live.
   */
  public handleClientAudioChunk(base64Pcm: string, t0: number): void {
    const t1 = Date.now();
    this.latencyMonitor.recordT0(t0, t1);

    if (this.geminiSession?.isConnected()) {
      this.geminiSession.sendAudioChunk(base64Pcm);
      this.callbacks.onStateChange('LISTENING');
    }
  }

  /**
   * Handles model streaming PCM audio output from Gemini Live.
   */
  public handleGeminiAudioOutput(base64Pcm24k: string): void {
    const t4 = Date.now();
    this.latencyMonitor.recordT3(t4 - 15);
    const latencyEvent = this.latencyMonitor.recordT4(t4);

    this.callbacks.onStateChange('SPEAKING');

    const audioEvent: AudioOutputEvent = {
      type: 'audio.output',
      sessionId: this.sessionId,
      data: base64Pcm24k,
      sampleRate: 24000,
      t4,
    };
    this.callbacks.sendToClient(audioEvent);

    if (latencyEvent) {
      this.callbacks.sendToClient(latencyEvent);
    }
  }

  /**
   * Handles partial transcript/translation text from Gemini Live.
   */
  public handleGeminiTranscriptPartial(text: string): void {
    this.latencyMonitor.recordT2();
    this.accumulatedTranslatedText += text;
    this.callbacks.onStateChange('TRANSLATING');

    const event: TranscriptPartialEvent = {
      type: 'transcript.partial',
      sessionId: this.sessionId,
      text,
      speaker: this.currentSpeaker,
      language: this.targetLanguage,
      timestamp: Date.now(),
    };
    this.callbacks.sendToClient(event);
  }

  /**
   * Handles turn completion.
   */
  public handleGeminiTurnComplete(): void {
    const finalEvent: TranscriptFinalEvent = {
      type: 'transcript.final',
      sessionId: this.sessionId,
      text: this.accumulatedTranslatedText.trim(),
      speaker: this.currentSpeaker,
      language: this.targetLanguage,
      timestamp: Date.now(),
    };
    this.callbacks.sendToClient(finalEvent);

    // Save TranslationMessage record to database asynchronously
    if (this.accumulatedTranslatedText.trim().length > 0) {
      this.persistTranslationMessage(
        this.accumulatedOriginalText || 'Speech segment',
        this.accumulatedTranslatedText.trim()
      ).catch(() => {});
    }

    this.accumulatedOriginalText = '';
    this.accumulatedTranslatedText = '';
    this.callbacks.onStateChange('CONNECTED');
  }

  /**
   * Handles user interruption.
   */
  public handleInterruption(): void {
    this.callbacks.onStateChange('INTERRUPTED');
    this.accumulatedTranslatedText = '';

    const interruptEvent: InterruptionEvent = {
      type: 'interruption',
      sessionId: this.sessionId,
      timestamp: Date.now(),
      reason: 'USER_SPOKE',
    };
    this.callbacks.sendToClient(interruptEvent);
  }

  public updateLanguages(sourceLang: string, targetLang: string): void {
    this.sourceLanguage = sourceLang;
    this.targetLanguage = targetLang;
  }

  public setSpeaker(speaker: string): void {
    this.currentSpeaker = speaker;
  }

  private async persistTranslationMessage(original: string, translated: string): Promise<void> {
    try {
      await prisma.translationMessage.create({
        data: {
          sessionId: this.sessionId,
          speaker: this.currentSpeaker,
          sourceLanguage: this.sourceLanguage,
          targetLanguage: this.targetLanguage,
          originalText: original,
          translatedText: translated,
          status: 'COMPLETED',
          latencyMs: this.latencyMonitor.getAverageLatency(),
        },
      });
    } catch {
      // Non-critical write error ignored
    }
  }
}
