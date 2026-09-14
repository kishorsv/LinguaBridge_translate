export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { currentUser } from "@/lib/auth";
export async function GET() {
  const me = currentUser();
  if (!me) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const db = readDB();
  const regs = db.registrations.filter((r: any) => r.userId === me.id);
  const evById = new Map(db.events.map((e: any) => [e.id, e]));
  return NextResponse.json({
    user: { ...me, passwordHash: undefined },
    registrations: regs.map((r: any) => ({ ...r, event: evById.get(r.eventId) })),
    attendance: db.attendance.filter((a: any) => a.userId === me.id),
    certificates: db.certificates.filter((c: any) => c.studentId === me.id),
    points: db.points.filter((p: any) => p.userId === me.id).reduce((s: number, p: any) => s + p.points, 0),
    badges: db.badges.filter((b: any) => b.userId === me.id),
    notifications: db.notifications.filter((n: any) => n.userId === me.id).slice().reverse().slice(0, 20),
    checklists: db.checklists.filter((c: any) => c.userId === me.id)
  });
}
