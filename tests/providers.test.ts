import { describe, it, expect } from 'vitest';
import { geminiLiveProvider, claudeProvider } from '../lib/providers';

describe('AI Providers Abstraction', () => {
  it('Gemini Live formats setup handshake message correctly', () => {
    const setup = geminiLiveProvider.createSetupMessage({
      sourceLanguage: 'kn-IN',
      targetLanguage: 'en-US',
    });

    expect(setup.setup).toBeDefined();
    expect(setup.setup.generationConfig.responseModalities).toEqual(['AUDIO']);
    expect(setup.setup.systemInstruction.parts[0].text).toContain('Kannada');
    expect(setup.setup.systemInstruction.parts[0].text).toContain('English (US)');
  });

  it('Gemini Live formats realtimeInput media chunk message correctly', () => {
    const mockPcm = 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    const chunk = geminiLiveProvider.createRealtimeAudioChunkMessage(mockPcm);

    expect(chunk.realtimeInput.mediaChunks[0].mimeType).toBe('audio/pcm;rate=16000');
    expect(chunk.realtimeInput.mediaChunks[0].data).toBe(mockPcm);
  });

  it('Claude provider returns structured interview evaluation schema', async () => {
    const report = await claudeProvider.generateInterviewReport({
      sessionId: 'test-report-session',
      sourceLanguage: 'kn-IN',
      targetLanguage: 'en-US',
      interviewTitle: 'Software Engineer Assessment',
      messages: [
        {
          speaker: 'USER',
          originalText: 'ನನ್ನ ಹೆಸರು ಕಿಶೋರ್. ನಾನು ಪೂರ್ಣ ಸ್ಟ್ಯಾಕ್ ಡೆವಲಪರ್.',
          translatedText: 'My name is Kishor. I am a full-stack developer.',
          timestamp: new Date(),
        },
      ],
    });

    expect(report.overallScore).toBeGreaterThanOrEqual(1);
    expect(report.overallScore).toBeLessThanOrEqual(100);
    expect(report.summary).toBeTruthy();
    expect(Array.isArray(report.keyStrengths)).toBe(true);
    expect(Array.isArray(report.growthAreas)).toBe(true);
    expect(report.actionableFeedback).toBeTruthy();
  });
});
