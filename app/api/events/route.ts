export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser, isAdminRole } from "@/lib/auth";
import { notifyAll } from "@/lib/gamify";

export async function GET(req: Request) {
  const db = readDB();
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("category");
  const q = (searchParams.get("q") || "").toLowerCase();
  let list = db.events.slice().sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) list = list.filter((e: any) => e.status === "published");
  if (cat) list = list.filter((e: any) => e.category === cat);
  if (q) list = list.filter((e: any) => (e.title + e.description + e.venue).toLowerCase().includes(q));
  return NextResponse.json({ events: list });
}

export async function POST(req: Request) {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const b = await req.json();
  if (!b.title || !b.date) return NextResponse.json({ error: "Title and date required." }, { status: 400 });
  const db = readDB();
  const ev = {
    id: uid("evt"), title: String(b.title).slice(0, 140), category: String(b.category || "Community Events"),
    description: String(b.description || ""), date: b.date, time: b.time || "10:00 AM",
    venue: String(b.venue || "Seminar Hall"), organizer: String(b.organizer || me.name),
    speaker: String(b.speaker || "TBA"), capacity: Number(b.capacity || 100), registered: 0,
    deadline: b.deadline || b.date, status: b.status || "draft", banner: "",
    rules: Array.isArray(b.rules) ? b.rules : [], resources: [],
    attendanceCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
    createdBy: me.id, createdAt: nowISO()
  };
  db.events.push(ev); writeDB(db);
  if (ev.status === "published") notifyAll("New event: " + ev.title, `${ev.date} · ${ev.time} · ${ev.venue}`);
  return NextResponse.json({ ok: true, event: ev });
}
