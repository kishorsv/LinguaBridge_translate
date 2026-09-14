export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { addPoints, awardBadge, notifyUser } from "@/lib/gamify";

export async function POST(req: Request) {
  const me = currentUser();
  if (!me) return NextResponse.json({ error: "Login required to register." }, { status: 401 });
  const { eventId } = await req.json();
  const db = readDB();
  const ev = db.events.find((e: any) => e.id === eventId);
  if (!ev || ev.status !== "published") return NextResponse.json({ error: "Event not available." }, { status: 404 });
  if (new Date(ev.deadline) < new Date(new Date().toDateString()) && ev.deadline !== ev.date) { /* soft check */ }
  if (db.registrations.some((r: any) => r.eventId === eventId && r.userId === me.id)) return NextResponse.json({ error: "Already registered." }, { status: 409 });
  if (ev.registered >= ev.capacity) return NextResponse.json({ error: "Event is full." }, { status: 409 });
  db.registrations.push({ id: uid("reg"), eventId, userId: me.id, userName: me.name, userEmail: me.email, status: "confirmed", attended: false, createdAt: nowISO() });
  ev.registered++;
  writeDB(db);
  addPoints(me.id, 15, `Registered: ${ev.title}`);
  awardBadge(me.id, "Early Bird", "🎟️", "Registered for an event");
  notifyUser(me.id, "Registration confirmed", `${ev.title} · ${ev.date} ${ev.time} · ${ev.venue}`);
  return NextResponse.json({ ok: true });
}
export async function GET() {
  const me = currentUser();
  if (!me) return NextResponse.json({ registrations: [] });
  const db = readDB();
  return NextResponse.json({ registrations: db.registrations.filter((r: any) => r.userId === me.id) });
}
