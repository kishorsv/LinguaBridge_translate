import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { INITIAL_SESSIONS } from "@/lib/mockDb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sessions = await prisma.translationSession.findMany({
      include: {
        messages: {
          orderBy: { timestamp: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    if (!sessions || sessions.length === 0) {
      return NextResponse.json({
        success: true,
        sessions: INITIAL_SESSIONS,
      });
    }

    return NextResponse.json({
      success: true,
      sessions,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: true,
      sessions: INITIAL_SESSIONS,
    });
  }
}

