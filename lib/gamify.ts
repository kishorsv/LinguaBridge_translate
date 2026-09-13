import { readDB, writeDB, nowISO, uid } from "./db";

export function addPoints(userId: string, points: number, reason: string) {
  const db = readDB();
  db.points.push({ id: uid("pt"), userId, points, reason, createdAt: nowISO() });
  writeDB(db);
}
export function awardBadge(userId: string, name: string, icon: string, awardedFor: string) {
  const db = readDB();
  if (db.badges.some((b: any) => b.userId === userId && b.name === name)) return;
  db.badges.push({ id: uid("bdg"), userId, name, icon, awardedFor, createdAt: nowISO() });
  writeDB(db);
}
export function notifyUser(userId: string, title: string, body: string) {
  const db = readDB();
  db.notifications.push({ id: uid("ntf"), userId, title, body, read: false, createdAt: nowISO() });
  writeDB(db);
}
export function notifyAll(title: string, body: string) {
  const db = readDB();
  for (const u of db.users) db.notifications.push({ id: uid("ntf"), userId: u.id, title, body, read: false, createdAt: nowISO() });
  writeDB(db);
}
export function leaderboard(top = 50) {
  const db = readDB();
  const totals = new Map<string, number>();
  for (const p of db.points) totals.set(p.userId, (totals.get(p.userId) || 0) + p.points);
  const usersById = new Map(db.users.map((u: any) => [u.id, u]));
  return [...totals.entries()]
    .map(([userId, points]) => ({ userId, points, user: usersById.get(userId), badges: db.badges.filter((b: any) => b.userId === userId).length }))
    .filter((r) => r.user && r.user.isActive !== false)
    .sort((a, b) => b.points - a.points)
    .slice(0, top);
}
export function stats() {
  const db = readDB();
  const published = db.events.filter((e: any) => e.status === "published");
  return {
    members: db.users.filter((u: any) => u.isActive !== false).length,
    events: published.length,
    workshops: db.workshops.length + db.events.filter((e: any) => e.category === "Technical Workshops" && e.status === "published").length,
    hackathons: db.hackathons.length,
    projects: db.projects.filter((p: any) => p.status === "approved").length,
    techTalks: db.techtalks.length,
    certificates: db.certificates.length,
    registrations: db.registrations.length
  };
}
