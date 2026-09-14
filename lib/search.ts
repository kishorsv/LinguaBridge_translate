import type { DB } from "./db";

export interface SearchHit {
  type: string;
  title: string;
  sub: string;
  href: string;
  external?: boolean;
}

/** Case-insensitive flat matcher across the public DB collections. */
export function searchDB(db: DB, query: string, limit = 60): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  const add = (h: SearchHit) => { if (hits.length < limit) hits.push(h); };
  const isHit = (parts: unknown[]) => parts.map((p) => String(p ?? "")).join(" ").toLowerCase().includes(q);

  for (const e of db.events) {
    if (e.status === "draft" || e.status === "cancelled") continue;
    if (isHit([e.title, e.description, e.category, e.venue, e.speaker, e.organizer]))
      add({ type: "Event", title: e.title, sub: `${e.date} · ${e.time} · ${e.venue}`, href: `/events/${e.id}` });
  }
  for (const w of db.workshops) {
    if (isHit([w.title, w.description, w.level, w.instructor, w.objectives]))
      add({ type: "Workshop", title: w.title, sub: `${w.date || ""} · ${w.level || "All levels"} · ${w.instructor || w.speaker || ""}`.trim(), href: "/workshops" });
  }
  for (const h of db.hackathons) {
    if (isHit([h.title, h.theme, h.description, h.problemStatements, h.status]))
      add({ type: "Hackathon", title: h.title, sub: `${h.startDate || ""} → ${h.endDate || ""} · ${h.status}`, href: "/hackathons" });
  }
  for (const p of db.projects) {
    if (p.status !== "approved") continue;
    if (isHit([p.name, p.description, p.category, p.technologies, p.team]))
      add({ type: "Project", title: p.name, sub: `${p.category} · ${(p.technologies || []).join(", ")}`, href: "/projects" });
  }
  for (const r of db.resources) {
    if (r.status !== "published") continue;
    if (isHit([r.title, r.description, r.category, r.type]))
      add({ type: "Resource", title: r.title, sub: `${r.category} · ${r.type}`, href: r.url || "#", external: true });
  }
  for (const a of db.announcements) {
    if (isHit([a.title, a.body, a.tag]))
      add({ type: "Announcement", title: a.title, sub: `${a.tag} · ${String(a.createdAt || "").slice(0, 10)}`, href: "/announcements" });
  }
  for (const t of db.techtalks) {
    if (isHit([t.topic, t.speaker, t.speakerBio, t.status]))
      add({ type: "Tech Talk", title: t.topic, sub: `${t.speaker} · ${t.date} ${t.time}`, href: "/tech-talks" });
  }
  for (const t of db.aitools) {
    if (isHit([t.name, t.description, t.category, t.useCase]))
      add({ type: "AI Tool", title: t.name, sub: `${t.category} · ${t.useCase}`, href: t.website || "#", external: true });
  }
  for (const c of db.challenges) {
    if (isHit([c.title, c.description, c.category, c.difficulty]))
      add({ type: "Challenge", title: c.title, sub: `${c.difficulty} · +${c.points} pts · ${c.category}`, href: "/coding" });
  }
  for (const u of db.users) {
    if (u.isActive === false) continue;
    if (isHit([u.name, u.department, u.semester, u.skills, u.bio, u.role]))
      add({ type: "Member", title: u.name, sub: `${u.department} · ${u.semester} · ${u.role}`, href: `/member/${u.id}` });
  }
  for (const c of db.certificates) {
    if (c.status === "revoked") continue;
    if (isHit([c.certId, c.studentName, c.event, c.type]))
      add({ type: "Certificate", title: `${c.studentName} — ${c.event}`, sub: c.certId, href: `/verify/${c.certId}` });
  }
  return hits;
}
