import { readDB } from "@/lib/db";
import { stats } from "@/lib/gamify";
import { SectionHeading, StatTile } from "@/components/premium/Section";
export const dynamic = "force-dynamic";
/** PHASE 2.12 — Impact dashboard: DB metrics + activity timeline. */
export default function OutcomesPage() {
  const s = stats();
  const db = readDB();
  const tiles = [
    ["Workshops conducted", s.workshops, "hands-on labs, live DB"],
    ["Students trained", s.members, "registered members"],
    ["Projects created", s.projects, "approved builds"],
    ["Hackathons conducted", s.hackathons, "sprints"],
    ["Certificates issued", s.certificates, "verifiable"],
    ["Tech talks", s.techTalks, "senior-junior"],
    ["Registrations", s.registrations, "event signups"],
    ["Community activities", db.events.filter((e: any) => e.status === "published").length, "published events"],
  ] as [string, number, string][];
  const timeline = [...db.events, ...db.hackathons.map((h: any) => ({ id: h.id, title: h.title, date: h.startDate, category: "Hackathon", description: h.theme }))]
    .sort((a: any, b: any) => +new Date(b.date || b.startDate) - +new Date(a.date || a.startDate)).slice(0, 12);
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Live impact" title="Community Impact Dashboard" sub="Every number is computed live from database records — not hardcoded. Timeline shows latest activities." status={{ label: "100% database-driven", tone: "green" }} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map(([k, v, hint]) => (<StatTile key={k} label={k} value={v} hint={hint} accent={k === "Workshops conducted"} />))}</div>
      <section className="glass p-6">
        <h2 className="font-display text-xl font-bold">Activity timeline</h2>
        <ol className="mt-4 space-y-0 border-l border-white/10 pl-0">
          {timeline.map((t: any) => (
            <li key={t.id} className="relative flex gap-4 pb-5 pl-6">
              <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-cyanx shadow-glow" />
              <div><p className="text-xs text-cyanx">{t.date} · {t.category}</p><p className="font-semibold">{t.title}</p><p className="line-clamp-1 text-sm text-muted">{t.description}</p></div>
            </li>
          ))}
          {timeline.length === 0 && <p className="pl-6 text-sm text-muted">Activities will appear here once events are published.</p>}
        </ol>
      </section>
    </div>
  );
}
