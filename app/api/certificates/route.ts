export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser, isAdminRole } from "@/lib/auth";
import { addPoints, notifyUser } from "@/lib/gamify";

export async function GET(req: Request) {
  const db = readDB();
  const { searchParams } = new URL(req.url);
  const mine = searchParams.get("mine");
  const me = currentUser();
  if (mine && me) return NextResponse.json({ certificates: db.certificates.filter((c: any) => c.studentId === me.id) });
  const code = searchParams.get("code");
  if (code) return NextResponse.json({ certificate: db.certificates.find((c: any) => c.certId === code) || null });
  return NextResponse.json({ certificates: db.certificates.slice().reverse().slice(0, 50) });
}
export async function POST(req: Request) {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { studentId, event, type } = await req.json();
  const db = readDB();
  const st = db.users.find((u: any) => u.id === studentId);
  if (!st) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  const year = new Date().getFullYear();
  const certId = `CERT-${year}-${String(db.certificates.length + 1).padStart(3, "0")}`;
  const cert = { id: uid("crt"), certId, studentId, studentName: st.name, event: event || "Community Program", date: new Date().toISOString().slice(0, 10), type: type || "Participation", status: "valid", createdAt: nowISO() };
  db.certificates.push(cert); writeDB(db);
  addPoints(studentId, 30, `Certificate: ${cert.event}`);
  notifyUser(studentId, "Certificate issued 🏅", `${cert.event} · Verify at /verify/${cert.certId}`);
  return NextResponse.json({ ok: true, certificate: cert });
}
