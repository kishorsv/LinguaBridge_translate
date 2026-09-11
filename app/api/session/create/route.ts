import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title = "Real-Time Translation Session",
      sourceLang = "kn",
      targetLang = "en",
      sessionType = "ROOM",
    } = body;

    // Get or fallback to demo user
    let user = await prisma.user.findFirst({
      where: { role: "USER" },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: "Kishor S V",
          email: "kishor@linguabridge.ai",
          role: "USER",
        },
      });
    }

    const session = await prisma.translationSession.create({
      data: {
        userId: user.id,
        title,
        sourceLang,
        targetLang,
        sessionType,
        status: "ACTIVE",
        durationSec: 0,
        wordsCount: 0,
        latencyAvgMs: 380,
      },
    });

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error: any) {
    console.error("Failed to create session:", error);
    return NextResponse.json(
      { error: "Could not create session", details: error.message },
      { status: 500 }
    );
  }
}

