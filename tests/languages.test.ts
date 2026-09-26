import { describe, it, expect } from 'vitest';
import {
  SUPPORTED_LANGUAGES,
  getLanguage,
  isValidLanguage,
  buildInterpreterSystemInstruction,
} from '../lib/languages';

describe('Language Configuration System', () => {
  it('supports at minimum Kannada, English, Hindi, Tamil, Telugu, and international languages', () => {
    const requiredCodes = ['kn-IN', 'en-US', 'hi-IN', 'ta-IN', 'te-IN', 'ml-IN', 'mr-IN', 'bn-IN', 'gu-IN', 'es-ES', 'fr-FR', 'de-DE', 'ja-JP'];
    for (const code of requiredCodes) {
      expect(SUPPORTED_LANGUAGES[code]).toBeDefined();
      expect(SUPPORTED_LANGUAGES[code].name).toBeTruthy();
      expect(SUPPORTED_LANGUAGES[code].nativeName).toBeTruthy();
    }
  });

  it('correctly retrieves language by BCP-47 tag or fallback', () => {
    const kannada = getLanguage('kn-IN');
    expect(kannada.name).toBe('Kannada');
    expect(kannada.nativeName).toBe('ಕನ್ನಡ');

    const english = getLanguage('en-US');
    expect(english.name).toBe('English (US)');

    // Fallback on short code
    const shortKn = getLanguage('kn');
    expect(shortKn.code).toBe('kn-IN');
  });

  it('validates supported languages accurately', () => {
    expect(isValidLanguage('kn-IN')).toBe(true);
    expect(isValidLanguage('en-US')).toBe(true);
    expect(isValidLanguage('invalid-lang-xyz')).toBe(false);
  });

  it('builds high-fidelity simultaneous interpreter instructions', () => {
    const prompt = buildInterpreterSystemInstruction('kn-IN', 'en-US');
    expect(prompt).toContain('Kannada');
    expect(prompt).toContain('English (US)');
    expect(prompt).toContain('ZERO CONVERSATIONAL FILLERS');
  });
});
