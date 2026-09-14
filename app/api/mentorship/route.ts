export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { currentUser } from "@/lib/auth";

/** PHASE — Mentorship API: public mentor directory + the student's own requests. */
export async function GET() {
  const db = readDB();
  const s = getSettings();
  const me = currentUser();
  const mine = me ? db.mentorshipRequests.filter((r: any) => r.studentId === me.id).slice().reverse() : [];
  return NextResponse.json({
    mentors: s.mentors,
    mentorshipRequests: mine,
    configRequired: s.mentors.length === 0,
  });
}