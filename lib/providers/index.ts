export * from './ai-provider';
export * from './gemini-live-provider';
export * from './claude-provider';

import { GeminiLiveProvider } from './gemini-live-provider';
import { ClaudeProvider } from './claude-provider';

export const geminiLiveProvider = new GeminiLiveProvider();
export const claudeProvider = new ClaudeProvider();
