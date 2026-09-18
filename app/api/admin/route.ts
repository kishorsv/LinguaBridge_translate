export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser, isAdminRole } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/settings";
const SETTING_KEYS = ["communityName", "tagline", "vision", "mission", "description", "contactEmail", "department", "facultyAdvisor", "studentLead", "github", "linkedin", "backgroundUrl", "backgroundType", "backgroundPreset", "backgroundStyle"];
export async function POST(req: Request) {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const b = await req.json();
  const db = readDB();
  if (b.kind === "announcement") db.announcements.push({ id: uid("ann"), title: b.title || "Update", body: b.body || b.url || "", tag: b.tag || "General", pinned: false, createdAt: nowISO() });
  else if (b.kind === "resource") db.resources.push({ id: uid("res"), title: b.title || "Resource", category: b.category || "Programming", type: b.type || "link", url: b.url || "#", description: b.description || "", status: "published", createdAt: nowISO() });
  else if (b.kind === "hackathon") db.hackathons.push({ id: uid("hck"), title: b.title || "Hackathon", theme: b.theme || b.title || "Open innovation", description: b.description || b.url || "", startDate: b.startDate || new Date().toISOString().slice(0, 10), endDate: b.endDate || new Date().toISOString().slice(0, 10), venue: b.venue || "Innovation Hub", teamSize: b.teamSize || "2-4", status: "upcoming", problemStatements: b.problemStatements || [b.theme || b.title || "Open innovation"], rules: [], mentors: [], judges: [], winners: [], registrations: 0, createdAt: nowISO() });
  else if (b.kind === "techtalk") db.techtalks.push({ id: uid("tt"), topic: b.topic || b.title || "Tech Talk", speaker: b.speaker || "Senior Mentor", speakerBio: b.speakerBio || "", date: b.date || new Date().toISOString().slice(0, 10), time: b.time || "4:00 PM", venue: b.venue || "Seminar Hall", status: "upcoming", questions: [], resources: [], createdAt: nowISO() });
  else if (b.kind === "aitool") db.aitools.push({ id: uid("ai"), name: b.name || b.title || "AI Tool", category: b.category || "AI Assistants", description: b.description || b.url || "", website: b.website || b.url || "#", useCase: b.useCase || "Learning", createdAt: nowISO() });
  else if (b.kind === "approve-project" || b.kind === "reject-project") {
    const p = db.projects.find((x: any) => x.id === b.id);
    if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
    p.status = b.kind === "approve-project" ? "approved" : "rejected";
  } else if (b.kind === "workshop") {
    db.workshops.push({ id: uid("ws"), title: b.title, category: "Technical Workshops", description: b.description || "", date: b.date, time: b.time || "10:00 AM", venue: b.venue || "Lab 1", organizer: me.name, speaker: b.speaker || me.name, capacity: 60, registered: 0, deadline: b.date, status: "published", banner: "", rules: [], resources: [], attendanceCode: Math.random().toString(36).slice(2, 8).toUpperCase(), createdBy: me.id, createdAt: nowISO(), duration: "2 hours", level: "Beginner", objectives: [], prerequisites: [], instructor: b.speaker || me.name });
  } else if (b.kind === "settings") {
    const fields: any = {};
    for (const k of SETTING_KEYS) if (b[k] !== undefined) fields[k] = String(b[k]).slice(0, 500);
    // Assign back onto this request's db so the writeDB(db) below persists the
    // settings instead of overwriting them with a stale copy.
    db.settings = saveSettings(fields, typeof b.mentorsText === "string" ? b.mentorsText : undefined, db);
  } else if (b.action === "create_badge") {
    if (!b.name || !b.userId) return NextResponse.json({ error: "name and userId required" }, { status: 400 });
    db.badges.push({ id: uid("bdg"), userId: b.userId, name: b.name, icon: b.icon || "🏅", awardedFor: b.awardedFor || "Custom achievement", createdAt: nowISO() });
  } else if (b.action === "delete_badge") {
    const idx = db.badges.findIndex((x: any) => x.id === b.id);
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
    db.badges.splice(idx, 1);
  } else return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  writeDB(db);
  return NextResponse.json({ ok: true });
}
export async function GET() {
  const me = currentUser();
  if (!me || !isAdminRole(me.role)) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const db = readDB();
  const byMonth: Record<string, number> = {};
  for (const r of db.registrations) { const m = String(r.createdAt).slice(0, 7); byMonth[m] = (byMonth[m] || 0) + 1; }
  const byCat: Record<string, number> = {};
  for (const e of db.events) byCat[e.category] = (byCat[e.category] || 0) + (e.registered || 0);
  return NextResponse.json({
    totals: { users: db.users.length, events: db.events.length, registrations: db.registrations.length, attendance: db.attendance.length, projects: db.projects.length, certificates: db.certificates.length, feedback: db.feedback.length },
    byMonth: Object.entries(byMonth).sort().map(([month, count]) => ({ month, count })),
    byCat: Object.entries(byCat).map(([cat, count]) => ({ cat, count })),
    recent: db.registrations.slice(-10).reverse(), feedback: db.feedback.slice(-20).reverse(),
    users: db.users.map((u: any) => ({ id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, semester: u.semester })),
    settings: getSettings()
  });
}
