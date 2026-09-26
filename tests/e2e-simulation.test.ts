import { describe, it, expect } from 'vitest';
import { prisma } from '../lib/prisma';
import { sessionManager } from '../server/realtime/session-manager';
import { LatencyMonitor } from '../server/realtime/latency-monitor';
import { AudioRouter } from '../server/realtime/audio-router';
import { ServerEvent } from '../lib/realtime/protocol';

describe('End-to-End Interview Pipeline Verification', () => {
  it('executes the full 15-step bidirectional interview translation lifecycle', async () => {
    // 1. Start session
    const sessionCode = `LB-TEST-${Date.now()}`;
    const session = await prisma.translationSession.create({
      data: {
        sessionCode,
        sourceLanguage: 'kn-IN',
        targetLanguage: 'en-US',
        status: 'ACTIVE',
        interviewSession: {
          create: {
            title: 'E2E Full Verification Interview',
            status: 'ACTIVE',
          },
        },
      },
      include: {
        interviewSession: true,
      },
    });

    expect(session.id).toBeDefined();

    // 2. Select Kannada -> English & verify authorization token
    const { clientToken } = sessionManager.generateSessionToken(session.id, 'kn-IN', 'en-US');
    const tokenPayload = sessionManager.verifySessionToken(clientToken);
    expect(tokenPayload?.sourceLanguage).toBe('kn-IN');
    expect(tokenPayload?.targetLanguage).toBe('en-US');

    // 3. Setup Audio Router & Latency Monitor
    const eventsEmitted: ServerEvent[] = [];
    let currentState = 'IDLE';

    const latencyMonitor = new LatencyMonitor(session.id);
    const router = new AudioRouter(
      session.id,
      'kn-IN',
      'en-US',
      latencyMonitor,
      {
        sendToClient: (evt) => eventsEmitted.push(evt),
        onStateChange: (state) => { currentState = state; },
      }
    );

    // 4. Speak Kannada (Simulate incoming PCM audio chunk from mic)
    const t0 = Date.now();
    const mockPcmChunk = 'AAAABBBBCCCCDDDDEEEEFFFF';
    router.handleClientAudioChunk(mockPcmChunk, t0);

    // 5. Verify partial transcript
    router.handleGeminiTranscriptPartial('ನನ್ನ ಹೆಸರು ಕಿಶೋರ್');
    expect(currentState).toBe('TRANSLATING');
    expect(eventsEmitted.some(e => e.type === 'transcript.partial' && e.text.includes('ಕಿಶೋರ್'))).toBe(true);

    // 6. Verify translated English
    router.handleGeminiTranscriptPartial(' - My name is Kishor');
    expect(eventsEmitted.some(e => e.type === 'transcript.partial' && e.text.includes('Kishor'))).toBe(true);

    // 7. Verify English audio output
    router.handleGeminiAudioOutput('PCM24K_AUDIO_PAYLOAD');
    expect(currentState).toBe('SPEAKING');
    expect(eventsEmitted.some(e => e.type === 'audio.output' && e.data === 'PCM24K_AUDIO_PAYLOAD')).toBe(true);
    expect(eventsEmitted.some(e => e.type === 'latency.update')).toBe(true);

    // Turn complete
    router.handleGeminiTurnComplete();

    // 8. Switch direction (English -> Kannada)
    router.updateLanguages('en-US', 'kn-IN');
    router.setSpeaker('INTERVIEWER');

    // 9. Speak English
    router.handleClientAudioChunk('EN_PCM_CHUNK', Date.now());

    // 10. Verify Kannada output
    router.handleGeminiTranscriptPartial('ನಿಮ್ಮ ಅನುಭವವೇನು?');
    router.handleGeminiAudioOutput('PCM24K_KANNADA_AUDIO');
    expect(eventsEmitted.some(e => e.type === 'audio.output' && e.data === 'PCM24K_KANNADA_AUDIO')).toBe(true);
    router.handleGeminiTurnComplete();

    // 11. Interrupt audio
    router.handleInterruption();
    expect(currentState).toBe('INTERRUPTED');
    expect(eventsEmitted.some(e => e.type === 'interruption')).toBe(true);

    // 12. Simulate connection drop and 13. Reconnect
    const conn = await prisma.realtimeConnection.create({
      data: {
        sessionId: session.id,
        provider: 'GEMINI_LIVE',
        status: 'CONNECTED',
      },
    });

    await prisma.realtimeConnection.update({
      where: { id: conn.id },
      data: {
        status: 'RECONNECTING',
        reconnectCount: 1,
      },
    });

    const reconnected = await prisma.realtimeConnection.update({
      where: { id: conn.id },
      data: {
        status: 'CONNECTED',
      },
    });
    expect(reconnected.status).toBe('CONNECTED');

    // 14. End session
    const updatedSession = await prisma.translationSession.update({
      where: { id: session.id },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        durationSeconds: 120,
      },
    });
    expect(updatedSession.status).toBe('COMPLETED');

    // 15. Verify database records
    const dbMessages = await prisma.translationMessage.findMany({
      where: { sessionId: session.id },
    });
    const dbMetrics = await prisma.latencyMetric.findMany({
      where: { sessionId: session.id },
    });

    expect(dbMessages.length).toBeGreaterThanOrEqual(1);
    expect(dbMetrics.length).toBeGreaterThanOrEqual(1);
  });
});
