import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { geminiLiveProvider, claudeProvider } from '@/lib/providers';
import { sessionManager } from '@/server/realtime/session-manager';

export async function GET() {
  let dbStatus = 'healthy';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'unhealthy';
  }

  const geminiConfigured = geminiLiveProvider.isConfigured();
  const claudeConfigured = claudeProvider.isConfigured();
  const activeSessions = sessionManager.getActiveSessionCount();

  return NextResponse.json({
    status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
    service: 'LinguaBridge AI Real-Time Gateway',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    realtime: 'healthy',
    activeSessions,
    gemini: geminiConfigured ? 'configured' : 'not_configured',
    claude: claudeConfigured ? 'configured' : 'not_configured',
  });
}
