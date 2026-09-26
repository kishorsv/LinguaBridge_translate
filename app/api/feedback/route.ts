import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rating = 5, category = "TRANSLATION_QUALITY", comment } = body;

    if (!comment || typeof comment !== "string") {
      return NextResponse.json({ error: "Comment is required" }, { status: 400 });
    }

    const feedback = await prisma.feedback.create({
      data: {
        rating,
        category,
        comment,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Thank you for helping us refine LinguaBridge AI.",
      feedback,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Could not submit feedback", details: error.message },
      { status: 500 }
    );
  }
}

