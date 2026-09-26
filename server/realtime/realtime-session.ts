import WebSocket from 'ws';
import { ClientEvent, ServerEvent, RealtimeState } from '../../lib/realtime/protocol';
import { LatencyMonitor } from './latency-monitor';
import { ReconnectManager } from './reconnect-manager';
import { GeminiLiveSession } from './gemini-live';
import { AudioRouter } from './audio-router';
import { geminiLiveProvider } from '../../lib/providers';
import { prisma } from '../../lib/prisma';

export class RealtimeSession {
  public readonly sessionId: string;
  public sourceLanguage: string;
  public targetLanguage: string;
  public state: RealtimeState = 'IDLE';

  private clientWs: WebSocket;
  private latencyMonitor: LatencyMonitor;
  private reconnectManager: ReconnectManager;
  private audioRouter: AudioRouter;
  private geminiSession: GeminiLiveSession | null = null;
  private connectionDbId: string | null = null;
  private isDestroyed = false;

  constructor(
    sessionId: string,
    clientWs: WebSocket,
    sourceLanguage = 'kn-IN',
    targetLanguage = 'en-US'
  ) {
    this.sessionId = sessionId;
    this.clientWs = clientWs;
    this.sourceLanguage = sourceLanguage;
    this.targetLanguage = targetLanguage;

    this.latencyMonitor = new LatencyMonitor(sessionId);
    this.reconnectManager = new ReconnectManager();

    this.audioRouter = new AudioRouter(
      sessionId,
      sourceLanguage,
      targetLanguage,
      this.latencyMonitor,
      {
        sendToClient: (event: ServerEvent) => this.sendClient(event),
        onStateChange: (newState: string) => this.setState(newState as RealtimeState),
      }
    );
  }

  public async initialize(): Promise<void> {
    this.setState('CONNECTING');

    // Create database connection record
    try {
      const conn = await prisma.realtimeConnection.create({
        data: {
          sessionId: this.sessionId,
          provider: 'GEMINI_LIVE',
          status: 'CONNECTING',
        },
      });
      this.connectionDbId = conn.id;
    } catch {
      // Ignore if session not yet in DB
    }

    if (geminiLiveProvider.isConfigured()) {
      await this.connectToGemini();
    } else {
      console.warn(`[RealtimeSession] GOOGLE_AI_API_KEY not set for session ${this.sessionId}. Operating in graceful simulation mode.`);
      this.setState('CONNECTED');
      this.sendClient({
        type: 'connection.connected',
        sessionId: this.sessionId,
        provider: 'FALLBACK',
        timestamp: Date.now(),
      });
    }
  }

  private async connectToGemini(): Promise<boolean> {
    try {
      this.geminiSession = new GeminiLiveSession(
        this.sourceLanguage,
        this.targetLanguage,
        {
          onConnected: () => {
            this.setState('CONNECTED');
            this.reconnectManager.reset();
            this.sendClient({
              type: 'connection.connected',
              sessionId: this.sessionId,
              provider: 'GEMINI_LIVE',
              timestamp: Date.now(),
            });
            this.updateDbConnectionStatus('CONNECTED');
          },
          onAudioOutput: (data) => this.audioRouter.handleGeminiAudioOutput(data),
          onTranscriptPartial: (text) => this.audioRouter.handleGeminiTranscriptPartial(text),
          onTranscriptFinal: () => {},
          onTurnComplete: () => this.audioRouter.handleGeminiTurnComplete(),
          onInterrupted: () => this.audioRouter.handleInterruption(),
          onError: (err) => {
            console.error(`[Gemini Error] session ${this.sessionId}:`, err.message);
            this.handleProviderFailure(err.message);
          },
          onClose: (code, reason) => {
            console.warn(`[Gemini Closed] session ${this.sessionId}: ${code} - ${reason}`);
            this.handleProviderDisconnect();
          },
        }
      );

      this.audioRouter.attachGeminiSession(this.geminiSession);
      await this.geminiSession.connect();
      return true;
    } catch (err) {
      console.error('Failed to establish Gemini Live connection:', err);
      this.handleProviderFailure(err instanceof Error ? err.message : 'Connection failed');
      return false;
    }
  }

  /**
   * Dispatches inbound client events.
   */
  public handleClientEvent(event: ClientEvent): void {
    if (this.isDestroyed) return;

    switch (event.type) {
      case 'audio.chunk':
        this.audioRouter.handleClientAudioChunk(event.data, event.t0);
        break;

      case 'language.change':
        this.sourceLanguage = event.sourceLanguage;
        this.targetLanguage = event.targetLanguage;
        this.audioRouter.updateLanguages(event.sourceLanguage, event.targetLanguage);
        this.geminiSession?.updateLanguages(event.sourceLanguage, event.targetLanguage);
        break;

      case 'audio.stop':
        this.setState('CONNECTED');
        break;

      case 'session.pause':
        this.setState('CONNECTED');
        break;

      case 'session.resume':
        this.setState('CONNECTED');
        break;

      case 'session.end':
        this.close();
        break;

      case 'ping':
        this.latencyMonitor.updateRoundTripTime(Date.now() - event.timestamp);
        this.sendClient({
          type: 'pong',
          clientTimestamp: event.timestamp,
          serverTimestamp: Date.now(),
        });
        break;
    }
  }

  private handleProviderFailure(message: string): void {
    this.setState('ERROR');
    this.sendClient({
      type: 'connection.error',
      sessionId: this.sessionId,
      code: 'PROVIDER_ERROR',
      message: `Gemini Live error: ${message}`,
      recoverable: true,
    });
    this.handleProviderDisconnect();
  }

  private handleProviderDisconnect(): void {
    if (this.isDestroyed) return;

    this.setState('RECONNECTING');
    this.updateDbConnectionStatus('RECONNECTING');

    this.reconnectManager.scheduleReconnect(
      async (attempt) => {
        this.sendClient({
          type: 'connection.reconnecting',
          sessionId: this.sessionId,
          attempt,
          maxAttempts: 5,
          delayMs: 1500 * attempt,
        });
        return await this.connectToGemini();
      },
      (attempt, delay) => {
        console.log(`Reconnecting Gemini Live session ${this.sessionId}, attempt ${attempt} in ${delay}ms`);
      },
      () => {
        this.setState('ERROR');
        this.sendClient({
          type: 'connection.error',
          sessionId: this.sessionId,
          code: 'RECONNECT_FAILED',
          message: 'Unable to restore Gemini Live streaming connection after multiple attempts. Please restart the interview bridge.',
          recoverable: false,
        });
      }
    );
  }

  public setState(newState: RealtimeState): void {
    if (this.state !== newState) {
      this.state = newState;
    }
  }

  public sendClient(event: ServerEvent): void {
    if (this.clientWs.readyState === WebSocket.OPEN) {
      this.clientWs.send(JSON.stringify(event));
    }
  }

  private async updateDbConnectionStatus(status: string): Promise<void> {
    if (!this.connectionDbId) return;
    try {
      await prisma.realtimeConnection.update({
        where: { id: this.connectionDbId },
        data: {
          status,
          reconnectCount: this.reconnectManager.getAttemptCount(),
          disconnectedAt: status === 'DISCONNECTED' ? new Date() : undefined,
        },
      });
    } catch {
      // Ignore DB error
    }
  }

  public close(): void {
    this.isDestroyed = true;
    this.setState('DISCONNECTED');
    this.reconnectManager.reset();

    if (this.geminiSession) {
      this.geminiSession.close();
      this.geminiSession = null;
    }

    this.updateDbConnectionStatus('DISCONNECTED').catch(() => {});

    this.sendClient({
      type: 'session.completed',
      sessionId: this.sessionId,
      durationSeconds: 0,
      totalMessages: 0,
      avgLatencyMs: this.latencyMonitor.getAverageLatency(),
    });

    if (this.clientWs.readyState === WebSocket.OPEN) {
      this.clientWs.close();
    }
  }
}
