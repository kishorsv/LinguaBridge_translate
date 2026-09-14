export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { addPoints } from "@/lib/gamify";
export async function GET() {
  const db = readDB();
  return NextResponse.json({
    projects: db.projects.filter((p: any) => p.status === "approved").slice().reverse(),
    pendingProjects: db.projects.filter((p: any) => p.status === "pending"),
    challenges: db.challenges, hackathons: db.hackathons,
    resources: db.resources.filter((r: any) => r.status === "published"),
    announcements: db.announcements.slice().reverse(),
    techtalks: db.techtalks, aitools: db.aitools, gallery: db.gallery, workshops: db.workshops,
    feedback: db.feedback.slice().reverse().slice(0, 100),
    mentorshipRequests: db.mentorshipRequests.slice().reverse().slice(0, 100),
    hackathonTeams: db.hackathonTeams, badges: db.badges
  });
}
export async function POST(req: Request) {
  const me = currentUser();
  if (!me) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await req.json();
  const db = readDB();
  if (b.kind === "project") {
    const p = { id: uid("prj"), name: String(b.name || "").slice(0, 120), description: String(b.description || ""), category: b.category || "Web", team: [me.name], technologies: Array.isArray(b.technologies) ? b.technologies : String(b.technologies || "").split(",").map((s: string) => s.trim()).filter(Boolean), github: b.github || "", demo: b.demo || "", status: "pending", submittedBy: me.id, createdAt: nowISO() };
    if (!p.name) return NextResponse.json({ error: "Project name required" }, { status: 400 });
    db.projects.push(p); writeDB(db);
    return NextResponse.json({ ok: true, message: "Submitted for admin review.", project: p });
  }
  if (b.kind === "feedback") {
    db.feedback.push({ id: uid("fb"), eventId: b.eventId || "general", userId: me.id, userName: me.name, rating: Number(b.rating || 5), message: String(b.message || ""), topic: String(b.topic || ""), createdAt: nowISO() });
    writeDB(db); addPoints(me.id, 5, "Submitted feedback");
    return NextResponse.json({ ok: true });
  }
  if (b.kind === "question") {
    const t = db.techtalks.find((x: any) => x.id === b.talkId);
    if (!t) return NextResponse.json({ error: "Talk not found" }, { status: 404 });
    t.questions.push({ id: uid("q"), user: me.name, text: String(b.text || "").slice(0, 500), createdAt: nowISO() });
    writeDB(db);
    return NextResponse.json({ ok: true });
  }
  if (b.kind === "submit-code") {
    const ch = db.challenges.find((x: any) => x.id === b.challengeId);
    if (!ch) return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    const code = String(b.code || "");
    const passed = code.trim().length > 20;
    db.submissions.push({ id: uid("sub"), challengeId: ch.id, userId: me.id, userName: me.name, code: code.slice(0, 5000), language: b.language || "python", passed, createdAt: nowISO() });
    writeDB(db);
    if (passed) addPoints(me.id, ch.points, `Solved: ${ch.title}`);
    return NextResponse.json({ ok: true, passed, points: passed ? ch.points : 0 });
  }
  if (b.kind === "checklist") {
    const ex = db.checklists.find((c: any) => c.userId === me.id && c.checklist === b.checklist);
    if (ex) { ex.items = b.items; ex.updatedAt = nowISO(); }
    else db.checklists.push({ userId: me.id, checklist: b.checklist, items: b.items, updatedAt: nowISO() });
    writeDB(db);
    return NextResponse.json({ ok: true });
  }
  if (b.kind === "notification-read") {
    const n = db.notifications.find((x: any) => x.id === b.id && x.userId === me.id);
    if (n) { n.read = true; writeDB(db); }
    return NextResponse.json({ ok: true });
  }
  if (b.kind === "mentorship-request") {
    const me2 = me;
    const exists = db.mentorshipRequests.some((r: any) => r.studentId === me2.id && r.status === "pending");
    if (exists) return NextResponse.json({ error: "You already have a pending mentorship request." }, { status: 409 });
    const req = { id: uid("mreq"), studentId: me2.id, studentName: me2.name, mentorName: String(b.mentorName || "Any senior mentor").slice(0, 80), topic: String(b.topic || "").slice(0, 120), message: String(b.message || "").slice(0, 500), status: "pending", createdAt: nowISO() };
    if (!req.topic) return NextResponse.json({ error: "Topic required" }, { status: 400 });
    db.mentorshipRequests.push(req); writeDB(db);
    return NextResponse.json({ ok: true, message: "Mentorship request submitted — the committee will connect you soon.", request: req });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
