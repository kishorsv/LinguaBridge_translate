import { NextRequest, NextResponse } from "next/server";
import { InterviewService } from "@/services/interview/InterviewService";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      jobRole = "Software Engineer",
      experienceLevel = "Senior",
      companyType = "Global Tech Enterprise",
      difficulty = "Challenging",
      nativeLang = "kn",
      targetLang = "en",
    } = body;

    const questions = InterviewService.getQuestionsForRole(jobRole);

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: "Kishor S V",
          email: "kishor@linguabridge.ai",
          role: "USER",
        },
      });
    }

    const session = await prisma.interviewSession.create({
      data: {
        userId: user.id,
        jobRole,
        experienceLevel,
        companyType,
        difficulty,
        nativeLang,
        targetLang,
        status: "IN_PROGRESS",
      },
    });

    return NextResponse.json({
      success: true,
      interviewId: session.id,
      questions,
      firstQuestion: questions[0],
      disclaimer:
        "LinguaBridge translates your speech. It does not generate or impersonate your answers. You speak naturally in your native language, and it is translated for the practice interviewer.",
    });
  } catch (error: any) {
    console.error("Interview start error:", error);
    return NextResponse.json(
      { error: "Failed to start interview practice", details: error.message },
      { status: 500 }
    );
  }
}

