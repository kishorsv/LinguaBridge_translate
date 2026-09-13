import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function CalendarPage() {
  const db = readDB();
  const items = db.events.filter((e: any) => e.status === "published").sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold">Community Calendar</h1><p className="text-muted">Upcoming schedule across all wings.</p></div>
      <div className="glass divide-y divide-white/5">{items.map((e: any) => (<div key={e.id} className="flex flex-wrap items-center gap-3 p-4 text-sm"><span className="chip">{e.date}</span><b>{e.title}</b><span className="text-muted">{e.time} · {e.venue} · {e.category}</span></div>))}{items.length === 0 && <p className="p-8 text-muted">Nothing scheduled yet.</p>}</div>
    </div>
  );
}
