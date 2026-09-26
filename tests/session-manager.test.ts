import { describe, it, expect } from 'vitest';
import { sessionManager } from '../server/realtime/session-manager';

describe('SessionManager & Token Authorization', () => {
  it('generates secure ephemeral JWT client tokens without exposing API keys', () => {
    const { clientToken, expiresAt } = sessionManager.generateSessionToken(
      'test-session-123',
      'kn-IN',
      'en-US',
      'user-456'
    );

    expect(clientToken).toBeTruthy();
    expect(typeof clientToken).toBe('string');
    expect(expiresAt).toBeTruthy();

    // Verify token does not contain raw API keys
    expect(clientToken).not.toContain('AIzaSy');
  });

  it('verifies valid ephemeral client tokens and extracts session payload', () => {
    const { clientToken } = sessionManager.generateSessionToken(
      'sess-verify-999',
      'kn-IN',
      'en-US'
    );

    const payload = sessionManager.verifySessionToken(clientToken);
    expect(payload).not.toBeNull();
    expect(payload?.sessionId).toBe('sess-verify-999');
    expect(payload?.sourceLanguage).toBe('kn-IN');
    expect(payload?.targetLanguage).toBe('en-US');
  });

  it('rejects tampered or malformed tokens', () => {
    const tampered = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.fake';
    const payload = sessionManager.verifySessionToken(tampered);
    expect(payload).toBeNull();
  });
});
