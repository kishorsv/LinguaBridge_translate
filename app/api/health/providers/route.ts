import { NextResponse } from 'next/server';
import { geminiLiveProvider, claudeProvider } from '@/lib/providers';

export async function GET() {
  const [geminiHealth, claudeHealth] = await Promise.all([
    geminiLiveProvider.checkHealth(),
    claudeProvider.checkHealth(),
  ]);

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    providers: {
      gemini: geminiHealth,
      claude: claudeHealth,
    },
  });
}
