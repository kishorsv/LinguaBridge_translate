export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { leaderboard } from "@/lib/gamify";
export async function GET() {
  const db = readDB();
  const rows = leaderboard(50).map((r: any, i: number) => ({
    rank: i + 1, name: r.user.privacy?.showStats === false ? r.user.name[0] + " (private)" : r.user.name,
    department: r.user.department, points: r.points, badges: r.badges
  }));
  return NextResponse.json({ leaderboard: rows, totalParticipants: db.points.length });
}
