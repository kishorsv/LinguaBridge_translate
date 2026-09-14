export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { stats, leaderboard } from "@/lib/gamify";
export async function GET() {
  const db = readDB();
  const upcoming = db.events.filter((e: any) => e.status === "published").sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date)).slice(0, 6);
  return NextResponse.json({ stats: stats(), upcoming, leaderboard: leaderboard(5).map((r: any) => ({ name: r.user.name, points: r.points, badges: r.badges })), announcements: db.announcements.slice(-5).reverse() });
}
