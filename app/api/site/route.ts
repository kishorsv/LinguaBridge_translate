export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
import { BG_PRESETS, PRESET_KEYS, STYLE_KEYS } from "@/lib/bg-presets";

/**
 * Public, non-sensitive community settings — consumed by client components
 * (e.g. the site background) so admin changes are live without a rebuild.
 * Only fields that are already safe to show on public pages are exposed.
 */
export async function GET(req: Request) {
  const s = getSettings();
  const url = new URL(req.url);
  // ?meta=1 adds the preset catalogue (kept out of the normal payload so the
  // hot path that pages hit on every load stays small).
  const body: Record<string, unknown> = {
    communityName: s.communityName,
    tagline: s.tagline,
    description: s.description,
    department: s.department,
    backgroundUrl: s.backgroundUrl,
    backgroundType: s.backgroundType,
    backgroundPreset: s.backgroundPreset,
    backgroundStyle: s.backgroundStyle,
  };
  if (url.searchParams.get("meta") === "1") {
    body.presets = PRESET_KEYS.map((k) => ({
      key: k,
      label: BG_PRESETS[k].label,
      blurb: BG_PRESETS[k].blurb,
      style: BG_PRESETS[k].style,
    }));
    body.styles = STYLE_KEYS;
  }
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" },
  });
}