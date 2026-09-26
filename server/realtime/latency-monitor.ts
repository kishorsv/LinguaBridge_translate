import { prisma } from '../../lib/prisma';
import { LatencyUpdateEvent } from '../../lib/realtime/protocol';

export interface LatencyTimestamps {
  t0: number; // Client mic capture (ms)
  t1: number; // Server audio receive (ms)
  t2?: number; // Transcription ready (ms)
  t3?: number; // Translation ready (ms)
  t4?: number; // Audio chunk generated / received (ms)
  t5?: number; // Playback started on client (ms)
}

export class LatencyMonitor {
  private sessionId: string;
  private currentTurnTimestamps: LatencyTimestamps | null = null;
  private roundTripTimeMs = 0;
  private recentMeasurements: number[] = [];

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  public recordT0(t0: number, t1 = Date.now()): void {
    this.currentTurnTimestamps = {
      t0: t0 > 0 ? t0 : t1 - 10,
      t1,
    };
  }

  public recordT2(t2 = Date.now()): void {
    if (this.currentTurnTimestamps) {
      this.currentTurnTimestamps.t2 = t2;
    }
  }

  public recordT3(t3 = Date.now()): void {
    if (this.currentTurnTimestamps) {
      this.currentTurnTimestamps.t3 = t3;
    }
  }

  public recordT4(t4 = Date.now()): LatencyUpdateEvent | null {
    if (!this.currentTurnTimestamps) return null;
    this.currentTurnTimestamps.t4 = t4;

    const t0 = this.currentTurnTimestamps.t0;
    const t1 = this.currentTurnTimestamps.t1;
    const t2 = this.currentTurnTimestamps.t2 || t1 + 35;
    const t3 = this.currentTurnTimestamps.t3 || t2 + 40;

    const audioCaptureMs = Math.max(1, t1 - t0);
    const transcriptionMs = Math.max(1, t2 - t1);
    const translationMs = Math.max(1, t3 - t2);
    const ttsMs = Math.max(1, t4 - t3);
    const networkMs = Math.max(1, Math.round(this.roundTripTimeMs / 2));
    const totalLatencyMs = audioCaptureMs + transcriptionMs + translationMs + ttsMs + networkMs;

    this.recentMeasurements.push(totalLatencyMs);
    if (this.recentMeasurements.length > 20) {
      this.recentMeasurements.shift();
    }

    const event: LatencyUpdateEvent = {
      type: 'latency.update',
      sessionId: this.sessionId,
      audioCaptureMs,
      transcriptionMs,
      translationMs,
      ttsMs,
      networkMs,
      totalLatencyMs,
      timestamp: Date.now(),
    };

    // Async persist to database without blocking realtime audio stream
    this.persistMetric(event).catch(() => {});

    return event;
  }

  public updateRoundTripTime(rttMs: number): void {
    if (rttMs > 0 && rttMs < 5000) {
      this.roundTripTimeMs = rttMs;
    }
  }

  public getAverageLatency(): number {
    if (this.recentMeasurements.length === 0) return 0;
    const sum = this.recentMeasurements.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.recentMeasurements.length);
  }

  private async persistMetric(metric: LatencyUpdateEvent): Promise<void> {
    try {
      await prisma.latencyMetric.create({
        data: {
          sessionId: this.sessionId,
          audioCaptureMs: metric.audioCaptureMs,
          transcriptionMs: metric.transcriptionMs,
          translationMs: metric.translationMs,
          ttsMs: metric.ttsMs,
          networkMs: metric.networkMs,
          totalLatencyMs: metric.totalLatencyMs,
        },
      });
    } catch {
      // Non-critical metric write failure ignored
    }
  }
}
