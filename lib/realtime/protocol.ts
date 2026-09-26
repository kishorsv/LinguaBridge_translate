/**
 * Strongly typed Real-Time Event Protocol for LinguaBridge AI.
 * Strict typing across Client, Server, and Gemini Live streaming pipeline.
 */

export type RealtimeState =
  | 'IDLE'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'LISTENING'
  | 'TRANSCRIBING'
  | 'TRANSLATING'
  | 'SPEAKING'
  | 'INTERRUPTED'
  | 'RECONNECTING'
  | 'DISCONNECTED'
  | 'ERROR';

// Client -> Server Events
export interface SessionStartEvent {
  type: 'session.start';
  sessionId: string;
  clientToken: string;
  sourceLanguage: string;
  targetLanguage: string;
  role?: 'INTERVIEWER' | 'CANDIDATE';
}

export interface AudioChunkEvent {
  type: 'audio.chunk';
  sessionId: string;
  data: string; // Base64 PCM 16kHz 16-bit mono
  t0: number;   // Mic capture timestamp in ms
}

export interface AudioStopEvent {
  type: 'audio.stop';
  sessionId: string;
}

export interface LanguageChangeEvent {
  type: 'language.change';
  sessionId: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface SessionPauseEvent {
  type: 'session.pause';
  sessionId: string;
}

export interface SessionResumeEvent {
  type: 'session.resume';
  sessionId: string;
}

export interface SessionEndEvent {
  type: 'session.end';
  sessionId: string;
}

export interface PingEvent {
  type: 'ping';
  timestamp: number;
}

export type ClientEvent =
  | SessionStartEvent
  | AudioChunkEvent
  | AudioStopEvent
  | LanguageChangeEvent
  | SessionPauseEvent
  | SessionResumeEvent
  | SessionEndEvent
  | PingEvent;

// Server -> Client Events
export interface SessionCreatedEvent {
  type: 'session.created';
  sessionId: string;
  sourceLanguage: string;
  targetLanguage: string;
  expiresAt: string;
}

export interface ConnectionConnectedEvent {
  type: 'connection.connected';
  sessionId: string;
  provider: 'GEMINI_LIVE' | 'FALLBACK';
  timestamp: number;
}

export interface TranscriptPartialEvent {
  type: 'transcript.partial';
  sessionId: string;
  text: string;
  speaker: string;
  language: string;
  timestamp: number;
}

export interface TranscriptFinalEvent {
  type: 'transcript.final';
  sessionId: string;
  text: string;
  speaker: string;
  language: string;
  timestamp: number;
}

export interface TranslationPartialEvent {
  type: 'translation.partial';
  sessionId: string;
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: number;
}

export interface TranslationFinalEvent {
  type: 'translation.final';
  sessionId: string;
  text: string;
  originalText: string;
  sourceLanguage: string;
  targetLanguage: string;
  latencyMs: number;
  timestamp: number;
}

export interface AudioOutputEvent {
  type: 'audio.output';
  sessionId: string;
  data: string; // Base64 PCM 24kHz 16-bit mono
  sampleRate: number;
  t0?: number;
  t1?: number;
  t2?: number;
  t3?: number;
  t4?: number; // Server emit timestamp
}

export interface SpeechStartedEvent {
  type: 'speech.started';
  sessionId: string;
  speaker: 'USER' | 'INTERVIEWER' | 'AI';
  timestamp: number;
}

export interface SpeechEndedEvent {
  type: 'speech.ended';
  sessionId: string;
  speaker: 'USER' | 'INTERVIEWER' | 'AI';
  timestamp: number;
}

export interface InterruptionEvent {
  type: 'interruption';
  sessionId: string;
  timestamp: number;
  reason: 'USER_SPOKE' | 'MANUAL_INTERRUPT';
}

export interface LatencyUpdateEvent {
  type: 'latency.update';
  sessionId: string;
  audioCaptureMs: number;    // T0 -> T1
  transcriptionMs: number;   // T1 -> T2
  translationMs: number;     // T2 -> T3
  ttsMs: number;             // T3 -> T4
  networkMs: number;         // Measured RTT / 2
  totalLatencyMs: number;    // T0 -> T5 end-to-end
  timestamp: number;
}

export interface ConnectionReconnectingEvent {
  type: 'connection.reconnecting';
  sessionId: string;
  attempt: number;
  maxAttempts: number;
  delayMs: number;
}

export interface ConnectionRestoredEvent {
  type: 'connection.restored';
  sessionId: string;
  reconnectCount: number;
}

export interface ConnectionErrorEvent {
  type: 'connection.error';
  sessionId: string;
  code: string;
  message: string;
  recoverable: boolean;
}

export interface SessionCompletedEvent {
  type: 'session.completed';
  sessionId: string;
  durationSeconds: number;
  totalMessages: number;
  avgLatencyMs: number;
}

export interface PongEvent {
  type: 'pong';
  clientTimestamp: number;
  serverTimestamp: number;
}

export type ServerEvent =
  | SessionCreatedEvent
  | ConnectionConnectedEvent
  | TranscriptPartialEvent
  | TranscriptFinalEvent
  | TranslationPartialEvent
  | TranslationFinalEvent
  | AudioOutputEvent
  | SpeechStartedEvent
  | SpeechEndedEvent
  | InterruptionEvent
  | LatencyUpdateEvent
  | ConnectionReconnectingEvent
  | ConnectionRestoredEvent
  | ConnectionErrorEvent
  | SessionCompletedEvent
  | PongEvent;
