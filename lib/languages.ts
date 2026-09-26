/**
 * Language Configuration System for LinguaBridge AI.
 * Provides metadata, speech synthesis mapping, Gemini voice settings,
 * and system prompts for simultaneous interview interpretation.
 */

export interface LanguageConfig {
  code: string;           // BCP-47 locale tag
  name: string;           // English name
  nativeName: string;     // Native script name
  isRtl?: boolean;
  geminiVoice: string;    // Prebuilt Gemini Live voice suited for the language
  webSpeechVoice?: string;
  flagEmoji: string;
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageConfig> = {
  'kn-IN': {
    code: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    geminiVoice: 'Puck',
    webSpeechVoice: 'kn-IN',
    flagEmoji: '🇮🇳',
  },
  'en-US': {
    code: 'en-US',
    name: 'English (US)',
    nativeName: 'English',
    geminiVoice: 'Aoede',
    webSpeechVoice: 'en-US',
    flagEmoji: '🇺🇸',
  },
  'hi-IN': {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    geminiVoice: 'Puck',
    webSpeechVoice: 'hi-IN',
    flagEmoji: '🇮🇳',
  },
  'ta-IN': {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    geminiVoice: 'Puck',
    webSpeechVoice: 'ta-IN',
    flagEmoji: '🇮🇳',
  },
  'te-IN': {
    code: 'te-IN',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    geminiVoice: 'Puck',
    webSpeechVoice: 'te-IN',
    flagEmoji: '🇮🇳',
  },
  'ml-IN': {
    code: 'ml-IN',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    geminiVoice: 'Puck',
    webSpeechVoice: 'ml-IN',
    flagEmoji: '🇮🇳',
  },
  'mr-IN': {
    code: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    geminiVoice: 'Puck',
    webSpeechVoice: 'mr-IN',
    flagEmoji: '🇮🇳',
  },
  'bn-IN': {
    code: 'bn-IN',
    name: 'Bengali',
    nativeName: 'বাংলা',
    geminiVoice: 'Puck',
    webSpeechVoice: 'bn-IN',
    flagEmoji: '🇮🇳',
  },
  'gu-IN': {
    code: 'gu-IN',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    geminiVoice: 'Puck',
    webSpeechVoice: 'gu-IN',
    flagEmoji: '🇮🇳',
  },
  'es-ES': {
    code: 'es-ES',
    name: 'Spanish',
    nativeName: 'Español',
    geminiVoice: 'Fenrir',
    webSpeechVoice: 'es-ES',
    flagEmoji: '🇪🇸',
  },
  'fr-FR': {
    code: 'fr-FR',
    name: 'French',
    nativeName: 'Français',
    geminiVoice: 'Charon',
    webSpeechVoice: 'fr-FR',
    flagEmoji: '🇫🇷',
  },
  'de-DE': {
    code: 'de-DE',
    name: 'German',
    nativeName: 'Deutsch',
    geminiVoice: 'Fenrir',
    webSpeechVoice: 'de-DE',
    flagEmoji: '🇩🇪',
  },
  'ja-JP': {
    code: 'ja-JP',
    name: 'Japanese',
    nativeName: '日本語',
    geminiVoice: 'Kore',
    webSpeechVoice: 'ja-JP',
    flagEmoji: '🇯🇵',
  },
};

export function getLanguage(code: string): LanguageConfig {
  const normalized = code.trim();
  if (SUPPORTED_LANGUAGES[normalized]) {
    return SUPPORTED_LANGUAGES[normalized];
  }
  // Try 2-letter fallback (e.g. "kn" -> "kn-IN")
  const short = normalized.split('-')[0].toLowerCase();
  for (const [key, lang] of Object.entries(SUPPORTED_LANGUAGES)) {
    if (key.toLowerCase().startsWith(short)) {
      return lang;
    }
  }
  return SUPPORTED_LANGUAGES['en-US'];
}

export function isValidLanguage(code: string): boolean {
  return Boolean(SUPPORTED_LANGUAGES[code] || Object.keys(SUPPORTED_LANGUAGES).some(k => k.startsWith(code)));
}

/**
 * Builds the high-fidelity simultaneous interpretation system instruction
 * for Gemini Live bidirectional voice streaming.
 */
export function buildInterpreterSystemInstruction(sourceLangCode: string, targetLangCode: string): string {
  const source = getLanguage(sourceLangCode);
  const target = getLanguage(targetLangCode);

  return `You are LinguaBridge AI, an ultra-low-latency professional simultaneous interpreter specialized for technical and corporate interviews.
Active Language Pair:
- Language A: ${source.name} (${source.code}, ${source.nativeName})
- Language B: ${target.name} (${target.code}, ${target.nativeName})

OPERATING INSTRUCTIONS:
1. When you receive speech in ${source.name}, immediately speak the simultaneous translation in ${target.name}.
2. When you receive speech in ${target.name}, immediately speak the simultaneous translation in ${source.name}.
3. ZERO CONVERSATIONAL FILLERS: Do NOT greet, do NOT explain, and do NOT say "The candidate said" or "The interviewer asked". Output ONLY the direct translated speech.
4. Professional fidelity: Preserve technical terminology (e.g., algorithms, databases, architecture terms, frameworks) accurately.
5. Natural conversational flow: Produce idiomatic speech with natural pacing, tone, and inflection.
6. Real-time stream: Begin audio response immediately without waiting for long pauses.`;
}
