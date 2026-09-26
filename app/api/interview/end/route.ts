import { NextRequest, NextResponse } from "next/server";
import { InterviewService } from "@/services/interview/InterviewService";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      interviewId,
      answers = [],
      jobRole = "Software Engineer",
      experienceLevel = "Senior",
      companyType = "Global Tech Enterprise",
      difficulty = "Challenging",
      nativeLang = "kn",
      targetLang = "en",
    } = body;

    const feedbackReport = InterviewService.generateFeedbackReport(answers, {
      jobRole,
      experienceLevel,
      companyType,
      difficulty,
      nativeLang,
      targetLang,
    });

    if (interviewId) {
      try {
        await prisma.interviewSession.update({
          where: { id: interviewId },
          data: {
            status: "COMPLETED",
            overallScore: feedbackReport.overallScore,
            grammarScore: feedbackReport.grammarScore,
            vocabScore: feedbackReport.vocabScore,
            clarityScore: feedbackReport.clarityScore,
            paceScore: feedbackReport.paceScore,
            confidenceScore: feedbackReport.confidenceScore,
            summaryFeedback: feedbackReport.summaryFeedback,
            endedAt: new Date(),
          },
        });
      } catch (dbErr) {
        console.warn("DB update error in interview end:", dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      feedback: feedbackReport,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to generate interview feedback", details: error.message },
      { status: 500 }
    );
  }
}

