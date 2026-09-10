import { NextResponse } from "next/server";
import { getPublicProviderConfig } from "@/lib/config/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/config — PUBLIC runtime configuration snapshot.
 * Contains zero secrets: only which providers are selected and whether each
 * service is live or in demo mode. Used by the demo banner and client UIs.
 */
export async function GET() {
  const config = await getPublicProviderConfig();
  return NextResponse.json({ success: true, ...config });
}
