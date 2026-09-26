/**
 * AI Provider Abstraction for LinguaBridge AI.
 * Allows multi-provider extensibility (Gemini Live real-time audio + Claude intelligence).
 */

export interface AnalysisInput {
  sessionId: string;
  sourceLanguage: string;
  targetLanguage: string;
  messages: Array<{
    speaker: string;
    originalText: string;
    translatedText: string;
    timestamp: Date | string;
  }>;
  interviewTitle?: string;
  candidateRole?: string;
}

export interface StructuredInterviewReport {
  overallScore: number; // 1-100
  summary: string;
  keyStrengths: string[];
  growthAreas: string[];
  communicationClarity: number; // 1-10
  technicalProficiency: number; // 1-10
  questionInsights: Array<{
    topic: string;
    question: string;
    candidateAnswerSummary: string;
    rating: 'STRONG' | 'ADEQUATE' | 'NEEDS_IMPROVEMENT';
    feedback: string;
  }>;
  actionableFeedback: string;
}

export interface ProviderHealth {
  providerName: string;
  configured: boolean;
  status: 'CONNECTED' | 'NOT_CONFIGURED' | 'INVALID' | 'CONNECTION_FAILED';
  model: string;
  latencyMs?: number;
  lastChecked: string;
  errorMessage?: string;
}

export interface AIProvider {
  name: string;
  type: 'REALTIME_AUDIO' | 'INTELLIGENCE_ANALYSIS';
  isConfigured(): boolean;
  checkHealth(): Promise<ProviderHealth>;
}
