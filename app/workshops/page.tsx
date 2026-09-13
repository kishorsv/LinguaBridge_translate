import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
const CATS = ["All", "Python", "Java", "Web Development", "Bootstrap", "AI Tools", "Prompt Engineering", "LinkedIn", "GitHub", "HackerRank", "LeetCode", "Career", "AI/ML", "Cybersecurity", "Cloud", "Full Stack"];
function catOf(w: any) {
  return String(w.title + " " + w.description + " " + (w.category || "")).toLowerCase();
}
/** PHASE 2.4 — Monthly Workshop System. Live DB only. */
export default function WorkshopsPage({ searchParams }: { searchParams: { cat?: string } }) {
  const cat = searchParams.cat || "All";
  const db = readDB();
  const all = [...db.workshops, ...db.events.filter((e: any) => e.category === "Technical Workshops")];
  const list = (cat === "All" ? all : all.filter((w: any) => catOf(w).includes(cat.toLowerCase()))).sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const today = new Date().toISOString().slice(0, 10);
  const cur = list.filter((w: any) => (w.date || "").slice(0, 7) === today.slice(0, 7));
  const next = list.find((w: any) => (w.date || "") >= today);
  const past = list.filter((w: any) => (w.date || "") < today).slice().reverse();
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Second week · every month" title="Monthly Workshop System" sub="Recurring hands-on labs in approved non-instructional slots. Objectives, prerequisites, registration and resources." status={{ label: `${list.length} workshops`, tone: "blue" }} />
      <div className="glass flex flex-wrap gap-2 p-4">
        {CATS.map((c) => (
          <a key={c} href={c === "All" ? "/workshops" : `/workshops?cat=${encodeURIComponent(c)}`} className={c === cat ? "rounded-full border border-electric/60 bg-gradient-to-r from-electric to-cyanx px-3 py-1.5 text-xs font-semibold text-white" : "rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"}>{c}</a>
        ))}
      </div>
      {next && (
        <GlassCard className="p-6" glow>
          <div className="flex items-center justify-between"><p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">Next Workshop</p><StatusDot label="Registration open" tone="green" /></div>
          <h2 className="mt-2 font-display text-xl font-bold">{next.title}</h2>
          <p className="text-sm text-muted">{next.date} · {next.time} · {next.venue} · {next.instructor || next.speaker}</p>
          <a href={`/events/${next.id}`} className="btn-primary mt-3 !text-xs">Quick register</a>
        </GlassCard>
      )}
      {list.length === 0 && <div className="glass p-10 text-center text-muted">No workshops in this track yet.</div>}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Current Month ({cur.length})</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {cur.map((w: any) => (
            <GlassCard key={w.id} className="p-5" glow>
              <div className="flex gap-2"><span className="chip">{w.level || "All levels"}</span><span className="chip">{w.duration || "2 hours"}</span><StatusDot label="This month" tone="blue" /></div>
              <h2 className="mt-2 font-display text-xl font-bold">{w.title}</h2>
              <p className="text-sm text-muted">{w.description}</p>
              <p className="mt-2 text-xs text-muted">Instructor: {w.instructor || w.speaker} · {w.date} · {w.time} · {w.venue}</p>
              <a href={`/events/${w.id}`} className="btn-primary mt-4 !px-4 !py-2 !text-xs">Open &amp; register</a>
            </GlassCard>
          ))}
          {cur.length === 0 && <p className="glass p-6 text-sm text-muted">Nothing scheduled this calendar month yet.</p>}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Upcoming Workshops ({list.filter((w: any) => (w.date || "") >= today).length})</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {list.filter((w: any) => (w.date || "") >= today).map((w: any) => (
            <article key={w.id} className="glass card-hover p-5">
              <div className="flex gap-2"><span className="chip">{w.level || "All levels"}</span><span className="chip">{w.duration || "2 hours"}</span></div>
              <h2 className="mt-2 font-display text-xl font-bold">{w.title}</h2>
              <p className="text-sm text-muted">{w.description}</p>
              <p className="mt-2 text-xs text-muted">Instructor: {w.instructor || w.speaker} · {w.date} · {w.time} · {w.venue}</p>
              {w.objectives?.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">{w.objectives.map((o: string, i: number) => <li key={i}>{o}</li>)}</ul>}
              <a href={`/events/${w.id}`} className="btn-primary mt-4 !px-4 !py-2 !text-xs">Open &amp; register</a>
            </article>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Past Workshops ({past.length})</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {past.map((w: any) => (
            <article key={w.id} className="glass p-4 opacity-80">
              <p className="chip">{w.date}</p>
              <h3 className="mt-1 font-bold">{w.title}</h3>
              <p className="text-xs text-muted">{w.instructor || w.speaker} · {w.venue}</p>
            </article>
          ))}
          {past.length === 0 && <p className="glass p-6 text-sm text-muted">Completed workshops with attendance and certificates will appear here.</p>}
        </div>
      </section>
    </div>
  );
}
