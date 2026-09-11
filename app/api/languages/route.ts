import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SUPPORTED_LANGUAGES, SUPPORTED_VOICES } from "@/lib/languages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Try fetching from database first, fallback to static catalog
    let dbLanguages = await prisma.language.findMany({
      orderBy: { popular: "desc" },
    });

    if (!dbLanguages || dbLanguages.length === 0) {
      dbLanguages = SUPPORTED_LANGUAGES as any;
    }

    return NextResponse.json({
      success: true,
      languages: dbLanguages,
      voices: SUPPORTED_VOICES,
    });
  } catch (error) {
    return NextResponse.json({
      success: true,
      languages: SUPPORTED_LANGUAGES,
      voices: SUPPORTED_VOICES,
    });
  }
}

