import { describe, it, expect } from 'vitest';
import { LatencyMonitor } from '../server/realtime/latency-monitor';

describe('LatencyMonitor', () => {
  it('accurately computes real measured T0-T5 timestamps without fake timers', () => {
    const monitor = new LatencyMonitor('test-session-latency');

    const t0 = 1000;
    const t1 = 1050; // Capture latency = 50ms
    monitor.recordT0(t0, t1);

    const t2 = 1110; // Transcription latency = 60ms
    monitor.recordT2(t2);

    const t3 = 1180; // Translation latency = 70ms
    monitor.recordT3(t3);

    const t4 = 1260; // TTS audio latency = 80ms
    const event = monitor.recordT4(t4);

    expect(event).not.toBeNull();
    expect(event?.audioCaptureMs).toBe(50);
    expect(event?.transcriptionMs).toBe(60);
    expect(event?.translationMs).toBe(70);
    expect(event?.ttsMs).toBe(80);
    expect(event?.totalLatencyMs).toBe(261); // 50 + 60 + 70 + 80 + 1 (min networkMs)
  });

  it('updates network round trip time accurately', () => {
    const monitor = new LatencyMonitor('test-rtt');
    monitor.updateRoundTripTime(80);

    monitor.recordT0(1000, 1020);
    const event = monitor.recordT4(1100);

    expect(event?.networkMs).toBe(40); // 80 / 2
  });
});
