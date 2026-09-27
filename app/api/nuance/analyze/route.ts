import { NextRequest, NextResponse } from "next/server";
import { analyzeCulturalNuance } from "@/lib/nuance/engine";
import { ToneRegister } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/nuance/analyze
 * Real-time Cultural & Tone Nuance Intelligence Analysis.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      sourceText = "",
      translatedText = "",
      sourceLang = "kn",
      targetLang = "en",
      targetRegister = "professional",
    } = body;

    if (!sourceText.trim() && !translatedText.trim()) {
      return NextResponse.json(
        { error: "sourceText or translatedText is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const analysis = analyzeCulturalNuance({
      sourceText: String(sourceText),
      translatedText: String(translatedText),
      sourceLang: String(sourceLang),
      targetLang: String(targetLang),
      targetRegister: targetRegister as ToneRegister,
    });

    return NextResponse.json({
      success: true,
      analysis,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Nuance analysis error:", error);
    return NextResponse.json(
      { error: "Cultural nuance analysis failed", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
