import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { claudeProvider } from '@/lib/providers';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = body.sessionId;

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId is required' }, { status: 400 });
    }

    const session = await prisma.translationSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        interviewSession: true,
      },
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Call Claude analysis pipeline
    const report = await claudeProvider.generateInterviewReport({
      sessionId: session.id,
      sourceLanguage: session.sourceLanguage,
      targetLanguage: session.targetLanguage,
      interviewTitle: session.interviewSession?.title || 'Technical Interview',
      messages: session.messages.map(m => ({
        speaker: m.speaker,
        originalText: m.originalText,
        translatedText: m.translatedText,
        timestamp: m.createdAt,
      })),
    });

    // Update interview session with summary and score
    if (session.interviewSession) {
      await prisma.interviewSession.update({
        where: { id: session.interviewSession.id },
        data: {
          summary: report.summary,
          feedbackScore: report.overallScore,
          status: 'COMPLETED',
        },
      });
    }

    return NextResponse.json({ report });
  } catch (err) {
    console.error('Interview analysis failed:', err);
    return NextResponse.json({ error: 'Failed to analyze interview session' }, { status: 500 });
  }
}
