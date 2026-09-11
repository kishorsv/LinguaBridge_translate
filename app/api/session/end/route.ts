import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, durationSec = 0, wordsCount = 0, messages = [] } = body;

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }

    const session = await prisma.translationSession.update({
      where: { id: sessionId },
      data: {
        status: "ENDED",
        durationSec,
        wordsCount,
        endedAt: new Date(),
      },
    });

    // Save messages if provided
    if (messages && messages.length > 0) {
      for (const msg of messages) {
        await prisma.translationMessage.create({
          data: {
            sessionId: session.id,
            senderRole: msg.senderRole || "YOU",
            speakerName: msg.speakerName || "Speaker",
            sourceLang: msg.sourceLang || session.sourceLang,
            targetLang: msg.targetLang || session.targetLang,
            originalText: msg.originalText || "",
            translatedText: msg.translatedText || "",
            confidence: msg.confidence || 0.98,
            latencyMs: msg.latencyMs || 380,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error: any) {
    console.error("Failed to end session:", error);
    return NextResponse.json(
      { error: "Could not end session", details: error.message },
      { status: 500 }
    );
  }
}

