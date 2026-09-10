import { MessageBubble, InterviewFeedbackReport, ProviderHealthItem, AnalyticsMetric } from "@/types";

export interface MockSession {
  id: string;
  title: string;
  sourceLang: string;
  targetLang: string;
  status: "ACTIVE" | "ENDED" | "PAUSED";
  durationSec: number;
  wordsCount: number;
  latencyAvgMs: number;
  createdAt: string;
  messages: MessageBubble[];
}

export const INITIAL_SESSIONS: MockSession[] = [
  {
    id: "sess-kn-en-01",
    title: "Global Engineering Architecture Sync",
    sourceLang: "kn",
    targetLang: "en",
    status: "ENDED",
    durationSec: 1420,
    wordsCount: 840,
    latencyAvgMs: 395,
    createdAt: "2026-09-04T10:15:00Z",
    messages: [
      {
        id: "msg-1",
        senderRole: "YOU",
        speakerName: "Kishor (Kannada)",
        sourceLang: "kn",
        targetLang: "en",
        originalText: "ನಮಸ್ಕಾರ, ಇವತ್ತಿನ ಆರ್ಕಿಟೆಕ್ಚರ್ ರಿವ್ಯೂ ಸಭೆಗೆ ಸ್ವಾಗತ.",
        translatedText: "Hello everyone, welcome to today's architecture review meeting.",
        confidence: 0.99,
        latencyMs: 380,
        timestamp: "10:15:10 AM",
      },
      {
        id: "msg-2",
        senderRole: "PARTNER",
        speakerName: "Sarah (English)",
        sourceLang: "en",
        targetLang: "kn",
        originalText: "Thank you Kishor. Can you walk us through the low-latency caching layer?",
        translatedText: "ಧನ್ಯವಾದಗಳು ಕಿಶೋರ್. ಕಡಿಮೆ ಲೇಟೆನ್ಸಿಯ ಕ್ಯಾಶಿಂಗ್ ಲೇಯರ್ ಬಗ್ಗೆ ನೀವು ನಮಗೆ ವಿವರಿಸಬಹುದೇ?",
        confidence: 0.98,
        latencyMs: 410,
        timestamp: "10:15:35 AM",
      },
      {
        id: "msg-3",
        senderRole: "YOU",
        speakerName: "Kishor (Kannada)",
        sourceLang: "kn",
        targetLang: "en",
        originalText: "ಖಂಡಿತ. ನಾವು ರೆಡಿಸ್ ಕ್ಲಸ್ಟರ್ ಬಳಸಿ 99.9% ಪ್ರಶ್ನೆಗಳನ್ನು 5 ಮಿಲಿಸೆಕೆಂಡ್‌ಗಿಂತ ಕಡಿಮೆ ಅವಧಿಯಲ್ಲಿ ತಲುಪಿಸುತ್ತಿದ್ದೇವೆ.",
        translatedText: "Certainly. By utilizing a Redis cluster, we are delivering 99.9% of queries in under 5 milliseconds.",
        confidence: 0.99,
        latencyMs: 395,
        timestamp: "10:16:05 AM",
      },
      {
        id: "msg-4",
        senderRole: "PARTNER",
        speakerName: "Sarah (English)",
        sourceLang: "en",
        targetLang: "kn",
        originalText: "That's impressive. How does it handle multi-region failover?",
        translatedText: "ಇದು ನಿಜಕ್ಕೂ ಪ್ರಭಾವಶಾಲಿಯಾಗಿದೆ. ಇದು ಮಲ್ಟಿ-ರೀಜನ್ ಫೇಲೋವರ್ ಅನ್ನು ಹೇಗೆ ನಿರ್ವಹಿಸುತ್ತದೆ?",
        confidence: 0.97,
        latencyMs: 390,
        timestamp: "10:16:40 AM",
      },
    ],
  },
  {
    id: "sess-kn-en-02",
    title: "Product Roadmap Planning",
    sourceLang: "kn",
    targetLang: "en",
    status: "ENDED",
    durationSec: 890,
    wordsCount: 520,
    latencyAvgMs: 415,
    createdAt: "2026-09-03T14:30:00Z",
    messages: [
      {
        id: "msg-21",
        senderRole: "YOU",
        speakerName: "Kishor (Kannada)",
        sourceLang: "kn",
        targetLang: "en",
        originalText: "ನಮ್ಮ ಮುಖ್ಯ ಗುರಿ ಗ್ರಾಹಕರ ಅನುಭವವನ್ನು ಸುಧಾರಿಸುವುದು.",
        translatedText: "Our primary objective is to elevate user experience and delight customers.",
        confidence: 0.98,
        latencyMs: 415,
        timestamp: "02:32:10 PM",
      },
    ],
  },
  {
    id: "sess-hi-en-03",
    title: "Executive Cross-Team Briefing",
    sourceLang: "hi",
    targetLang: "en",
    status: "ENDED",
    durationSec: 640,
    wordsCount: 390,
    latencyAvgMs: 430,
    createdAt: "2026-09-02T09:00:00Z",
    messages: [
      {
        id: "msg-31",
        senderRole: "YOU",
        speakerName: "Speaker (Hindi)",
        sourceLang: "hi",
        targetLang: "en",
        originalText: "आज की बैठक में सभी का स्वागत है।",
        translatedText: "Welcome everyone to today's briefing.",
        confidence: 0.99,
        latencyMs: 430,
        timestamp: "09:01:05 AM",
      },
    ],
  },
];

export const MOCK_PROVIDER_HEALTH: ProviderHealthItem[] = [
  {
    name: "OpenAI Whisper & GPT-4o",
    provider: "OPENAI",
    serviceType: "TRANSLATION",
    status: "HEALTHY",
    latencyMs: 320,
    maskedKey: "sk-proj-••••••••••••49B2",
    errorRatePercent: 0.04,
    lastChecked: "Just now",
  },
  {
    name: "Google Cloud Speech & Translate",
    provider: "GOOGLE",
    serviceType: "STT",
    status: "HEALTHY",
    latencyMs: 290,
    maskedKey: "AIzaSy••••••••••••93A1",
    errorRatePercent: 0.02,
    lastChecked: "2 mins ago",
  },
  {
    name: "Azure Cognitive Neural Speech",
    provider: "AZURE",
    serviceType: "TTS",
    status: "HEALTHY",
    latencyMs: 260,
    maskedKey: "az-speech-••••••••8F34",
    errorRatePercent: 0.05,
    lastChecked: "1 min ago",
  },
];

export const MOCK_ANALYTICS: AnalyticsMetric = {
  totalMinutes: 384,
  totalWords: 48920,
  totalSessions: 37,
  averageLatencyMs: 392,
  accuracyRate: 98.4,
  languageDistribution: [
    { language: "Kannada (ಕನ್ನಡ)", percentage: 58, count: 22 },
    { language: "English (Global)", percentage: 24, count: 9 },
    { language: "Hindi (हिन्दी)", percentage: 12, count: 4 },
    { language: "Telugu (తెలుగు)", percentage: 6, count: 2 },
  ],
  weeklyActivity: [
    { day: "Mon", minutes: 45, sessions: 4 },
    { day: "Tue", minutes: 68, sessions: 6 },
    { day: "Wed", minutes: 82, sessions: 8 },
    { day: "Thu", minutes: 54, sessions: 5 },
    { day: "Fri", minutes: 95, sessions: 9 },
    { day: "Sat", minutes: 30, sessions: 3 },
    { day: "Sun", minutes: 10, sessions: 2 },
  ],
};

