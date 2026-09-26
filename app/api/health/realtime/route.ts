import { NextResponse } from 'next/server';
import { sessionManager } from '@/server/realtime/session-manager';

export async function GET() {
  const activeSessions = sessionManager.getActiveSessionCount();

  return NextResponse.json({
    status: 'healthy',
    gateway: 'WebSocket BidiGenerateContent Pipeline',
    endpoint: '/api/realtime/ws',
    activeSessions,
    sampleRateIn: '16000Hz (PCM 16-bit Mono)',
    sampleRateOut: '24000Hz (PCM 16-bit Mono)',
    timestamp: new Date().toISOString(),
  });
}
