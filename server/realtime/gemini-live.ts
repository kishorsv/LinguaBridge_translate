import WebSocket from 'ws';
import { geminiLiveProvider } from '../../lib/providers';

export interface GeminiLiveCallbacks {
  onConnected: () => void;
  onAudioOutput: (base64Pcm24k: string) => void;
  onTranscriptPartial: (text: string) => void;
  onTranscriptFinal: (text: string) => void;
  onInterrupted: () => void;
  onTurnComplete: () => void;
  onError: (err: Error) => void;
  onClose: (code: number, reason: string) => void;
}

export class GeminiLiveSession {
  private ws: WebSocket | null = null;
  private isReady = false;
  private sourceLanguage: string;
  private targetLanguage: string;
  private callbacks: GeminiLiveCallbacks;
  private accumulatedText = '';

  constructor(
    sourceLanguage: string,
    targetLanguage: string,
    callbacks: GeminiLiveCallbacks
  ) {
    this.sourceLanguage = sourceLanguage;
    this.targetLanguage = targetLanguage;
    this.callbacks = callbacks;
  }

  public async connect(): Promise<void> {
    if (!geminiLiveProvider.isConfigured()) {
      throw new Error('GOOGLE_AI_API_KEY is not configured on the server');
    }

    const url = geminiLiveProvider.getWebSocketUrl();
    this.ws = new WebSocket(url);

    this.ws.on('open', () => {
      // Send setup handshake message immediately
      const setupMsg = geminiLiveProvider.createSetupMessage({
        sourceLanguage: this.sourceLanguage,
        targetLanguage: this.targetLanguage,
      });

      this.ws?.send(JSON.stringify(setupMsg));
      this.isReady = true;
      this.callbacks.onConnected();
    });

    this.ws.on('message', (data: WebSocket.RawData) => {
      try {
        const text = data.toString('utf-8');
        const message = JSON.parse(text);

        this.handleServerMessage(message);
      } catch (err) {
        console.error('Error parsing Gemini Live message:', err);
      }
    });

    this.ws.on('error', (err: Error) => {
      console.error('Gemini Live WebSocket error:', err.message);
      this.callbacks.onError(err);
    });

    this.ws.on('close', (code: number, reason: Buffer) => {
      this.isReady = false;
      this.callbacks.onClose(code, reason.toString());
    });
  }

  /**
   * Streams a chunk of 16kHz 16-bit linear PCM audio to Gemini Live.
   */
  public sendAudioChunk(base64Pcm: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isReady) {
      return;
    }

    const chunkMsg = geminiLiveProvider.createRealtimeAudioChunkMessage(base64Pcm);
    this.ws.send(JSON.stringify(chunkMsg));
  }

  /**
   * Injects text or sends user turn completed.
   */
  public sendTextMessage(text: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isReady) {
      return;
    }

    const msg = geminiLiveProvider.createClientTextMessage(text);
    this.ws.send(JSON.stringify(msg));
  }

  /**
   * Updates language configuration by sending a new system instruction turn.
   */
  public updateLanguages(sourceLanguage: string, targetLanguage: string): void {
    this.sourceLanguage = sourceLanguage;
    this.targetLanguage = targetLanguage;

    if (this.isReady && this.ws?.readyState === WebSocket.OPEN) {
      const instruction = geminiLiveProvider.createSetupMessage({
        sourceLanguage,
        targetLanguage,
      });
      // Re-send updated prompt
      this.sendTextMessage(
        `Language configuration updated. Now translate between ${sourceLanguage} and ${targetLanguage}.`
      );
    }
  }

  public isConnected(): boolean {
    return Boolean(this.ws && this.ws.readyState === WebSocket.OPEN && this.isReady);
  }

  public close(): void {
    this.isReady = false;
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // Ignore close error
      }
      this.ws = null;
    }
  }

  private handleServerMessage(message: Record<string, unknown>): void {
    const serverContent = message.serverContent as Record<string, unknown> | undefined;
    if (!serverContent) return;

    // Check for interruption from the model side
    if (serverContent.interrupted) {
      this.accumulatedText = '';
      this.callbacks.onInterrupted();
      return;
    }

    const modelTurn = serverContent.modelTurn as { parts?: Array<Record<string, unknown>> } | undefined;
    if (modelTurn?.parts) {
      for (const part of modelTurn.parts) {
        // Check for text transcript
        if (typeof part.text === 'string' && part.text.length > 0) {
          this.accumulatedText += part.text;
          this.callbacks.onTranscriptPartial(part.text);
        }

        // Check for streaming PCM audio data
        const inlineData = part.inlineData as { mimeType?: string; data?: string } | undefined;
        if (inlineData?.data) {
          this.callbacks.onAudioOutput(inlineData.data);
        }
      }
    }

    if (serverContent.turnComplete) {
      if (this.accumulatedText.trim().length > 0) {
        this.callbacks.onTranscriptFinal(this.accumulatedText.trim());
        this.accumulatedText = '';
      }
      this.callbacks.onTurnComplete();
    }
  }
}
