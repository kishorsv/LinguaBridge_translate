export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";
import { currentUser, isAdminRole } from "@/lib/auth";
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const db = readDB();
  const e = db.events.find((x: any) => x.id === params.id);
  if (!e) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ event: e, registrations: db.registrations.filter((r: any) => r.eventId === e.id) });
}
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const b = await req.json();
  const db = readDB();
  const e = db.events.find((x: any) => x.id === params.id);
  if (!e) return NextResponse.json({ error: "Not found" }, { status: 404 });
  for (const k of ["title", "category", "description", "date", "time", "venue", "organizer", "speaker", "capacity", "deadline", "status"]) if (b[k] !== undefined) e[k] = b[k];
  writeDB(db);
  return NextResponse.json({ ok: true, event: e });
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const me = currentUser();
  if (!me || me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Super admin only" }, { status: 403 });
  const db = readDB();
  db.events = db.events.filter((x: any) => x.id !== params.id);
  writeDB(db);
  return NextResponse.json({ ok: true });
}
