import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function SocialPage() {
  const db = readDB();
  const list = db.events.filter((e: any) => e.category === "Social Impact");
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold">Social Impact</h1><p className="text-muted">Digital literacy, sustainability and community builds.</p></div>
      <div className="grid gap-4 md:grid-cols-2">{list.map((e: any) => (<article key={e.id} className="glass p-5"><h2 className="font-bold">{e.title}</h2><p className="text-sm text-muted">{e.description}</p><p className="text-xs text-muted">{e.date} · {e.venue}</p></article>))}{list.length === 0 && <p className="glass p-8 text-muted">Impact drives will be published by organizers.</p>}</div>
    </div>
  );
}
