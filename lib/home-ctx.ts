import type { DB } from "@/lib/db";
import type { CommunitySettings } from "@/lib/types";

/** Result shape returned by lib/gamify `stats()`. Declared once for cross-file typing. */
export type StatsResult = ReturnType<typeof import("@/lib/gamify").stats>;
/** A single leaderboard row returned by lib/gamify `leaderboard()`. */
export type LeaderboardRow = ReturnType<typeof import("@/lib/gamify").leaderboard>[number];

/** Aggregated context passed from the home orchestrator to every home section. */
export interface HomeCtx {
  db: DB;
  s: StatsResult;
  cfg: CommunitySettings;
  lb: LeaderboardRow[];
}

