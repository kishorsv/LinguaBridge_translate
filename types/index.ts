export type PipelineState =
  | "IDLE"
  | "CONNECTING"
  | "LISTENING"
  | "TRANSCRIBING"
  | "TRANSLATING"
  | "SYNTHESIZING"
  | "PLAYING"
  | "PAUSED"
  | "ERROR"
  | "ENDED";

export interface LanguageItem {
  code: string;
  name: string;
  nativeName: string;
  script?: string;
  flag: string;
  isSupportedSTT: boolean;
  isSupportedTTS: boolean;
  isSupportedTrans: boolean;
  popular?: boolean;
}

export interface VoiceItem {
  voiceId: string;
  name: string;
  languageCode: string;
  gender: "FEMALE" | "MALE" | "NEUTRAL";
  provider: "OPENAI" | "GOOGLE" | "AZURE" | "BROWSER";
  sampleUrl?: string;
  isDefault?: boolean;
}

export interface MessageBubble {
  id: string;
  senderRole: "YOU" | "PARTNER";
  speakerName: string;
  sourceLang: string;
  targetLang: string;
  originalText: string;
  translatedText: string;
  confidence: number;
  latencyMs: number;
  timestamp: string;
  audioUrl?: string;
}

export interface InterviewMessageItem {
  id: string;
  speakerRole: "AI_INTERVIEWER" | "CANDIDATE";
  questionText?: string;
  answerNative?: string;
  answerTranslated?: string;
  feedbackNote?: string;
  timestamp: string;
}

export interface InterviewFeedbackReport {
  overallScore: number;
  grammarScore: number;
  vocabScore: number;
  clarityScore: number;
  paceScore: number;
  confidenceScore: number;
  summaryFeedback: string;
  strengths: string[];
  improvements: string[];
  sentenceCorrections: {
    original: string;
    translated: string;
    suggestedBetter: string;
    explanation: string;
  }[];
}

export interface ProviderHealthItem {
  name: string;
  provider: "OPENAI" | "GOOGLE" | "AZURE";
  serviceType: "STT" | "TRANSLATION" | "TTS";
  status: "HEALTHY" | "DEGRADED" | "STANDBY" | "OFFLINE";
  latencyMs: number;
  maskedKey: string;
  errorRatePercent: number;
  lastChecked: string;
}

export interface AnalyticsMetric {
  totalMinutes: number;
  totalWords: number;
  totalSessions: number;
  averageLatencyMs: number;
  accuracyRate: number;
  languageDistribution: { language: string; percentage: number; count: number }[];
  weeklyActivity: { day: string; minutes: number; sessions: number }[];
}

export type ToneRegister = "professional" | "casual" | "diplomatic";

export interface IdiomNuance {
  phrase: string;
  literalTranslation: string;
  culturalMeaning: string;
  targetEquivalent: string;
  socialContext: string;
  category: "Idiom" | "Proverb" | "Honorific" | "Colloquialism";
  languageCode: string;
}

export interface CulturalNuanceAnalysis {
  detectedTone: "Formal / Professional" | "Casual / Conversational" | "Diplomatic / Polite";
  formalityScore: number;
  politenessScore: number;
  culturalConfidence: number;
  activeRegister: ToneRegister;
  idiomsDetected: IdiomNuance[];
  culturalEtiquetteTips: string[];
  registerTranslations: {
    professional: string;
    casual: string;
    diplomatic: string;
  };
  explanation: string;
}

