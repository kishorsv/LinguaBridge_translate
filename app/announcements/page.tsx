import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function AnnouncementsPage() {
  const db = readDB();
  const list = db.announcements.slice().reverse();
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold">Announcement Center</h1><p className="text-muted">Deadlines and updates.</p></div>
      <div className="grid gap-3">{list.map((a: any) => (<article key={a.id} className="glass p-5"><p className="chip">{a.tag}</p><h2 className="mt-1 font-bold">{a.title}</h2><p className="text-sm text-muted">{a.body}</p></article>))}{list.length === 0 && <p className="glass p-8 text-muted">No announcements yet.</p>}</div>
    </div>
  );
}
