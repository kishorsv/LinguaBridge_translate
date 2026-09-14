export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser, isAdminRole } from "@/lib/auth";
import { addPoints, awardBadge } from "@/lib/gamify";

export async function POST(req: Request) {
  const me = currentUser();
  if (!me) return NextResponse.json({ error: "Login required." }, { status: 401 });
  const { eventId, code } = await req.json();
  const db = readDB();
  const ev = db.events.find((e: any) => e.id === eventId);
  if (!ev) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (String(code || "").toUpperCase().trim() !== String(ev.attendanceCode || "").toUpperCase())
    return NextResponse.json({ error: "Invalid attendance code." }, { status: 400 });
  if (db.attendance.some((a: any) => a.eventId === eventId && a.userId === me.id))
    return NextResponse.json({ error: "Attendance already marked." }, { status: 409 });
  db.attendance.push({ id: uid("att"), eventId, userId: me.id, userName: me.name, method: "code", createdAt: nowISO() });
  const reg = db.registrations.find((r: any) => r.eventId === eventId && r.userId === me.id);
  if (reg) reg.attended = true;
  writeDB(db);
  addPoints(me.id, 20, `Attended: ${ev.title}`);
  awardBadge(me.id, "Present & Active", "✅", "Marked attendance");
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  const me = currentUser();
  if (!me) return NextResponse.json({ attendance: [] });
  const db = readDB();
  const { searchParams } = new URL(req.url);
  const eventId = searchParams.get("eventId");
  if (eventId && isAdminRole(me.role)) return NextResponse.json({ attendance: db.attendance.filter((a: any) => a.eventId === eventId) });
  return NextResponse.json({ attendance: db.attendance.filter((a: any) => a.userId === me.id) });
}
