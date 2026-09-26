import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - start;

    return NextResponse.json({
      status: 'healthy',
      database: 'PostgreSQL',
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        database: 'PostgreSQL',
        error: err instanceof Error ? err.message : 'Database query failed',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
