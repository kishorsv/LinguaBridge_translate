import { NextRequest } from "next/server";
import { handleTranslate } from "@/lib/handlers/translateHandler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/translate — legacy alias routed through the same safe pipeline. */
export async function POST(req: NextRequest) {
  return handleTranslate(req);
}


