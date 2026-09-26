import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sessionManager } from '@/server/realtime/session-manager';
import { isValidLanguage } from '@/lib/languages';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const sourceLanguage = body.sourceLanguage || 'kn-IN';
    const targetLanguage = body.targetLanguage || 'en-US';
    const interviewTitle = body.interviewTitle || 'Multilingual Technical Interview';
    const userId = body.userId;

    if (!isValidLanguage(sourceLanguage) || !isValidLanguage(targetLanguage)) {
      return NextResponse.json(
        { error: 'Invalid or unsupported language pair provided.' },
        { status: 400 }
      );
    }

    const sessionCode = `LB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create TranslationSession in PostgreSQL
    const session = await prisma.translationSession.create({
      data: {
        sessionCode,
        sourceLanguage,
        targetLanguage,
        userId: userId || undefined,
        status: 'ACTIVE',
        interviewSession: {
          create: {
            title: interviewTitle,
            status: 'ACTIVE',
          },
        },
      },
      include: {
        interviewSession: true,
      },
    });

    // Generate secure ephemeral token for real-time streaming
    const { clientToken, expiresAt } = sessionManager.generateSessionToken(
      session.id,
      sourceLanguage,
      targetLanguage,
      userId
    );

    return NextResponse.json(
      {
        sessionId: session.id,
        sessionCode: session.sessionCode,
        clientToken,
        sourceLanguage,
        targetLanguage,
        expiresAt,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Session creation failed:', err);
    return NextResponse.json(
      { error: 'Internal server error while initializing realtime session' },
      { status: 500 }
    );
  }
}
