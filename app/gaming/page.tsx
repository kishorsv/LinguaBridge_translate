import { readDB } from "@/lib/db";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
export const dynamic = "force-dynamic";
/** PHASE 2.11 — Gaming + IQ sections with leaderboard. Live DB. */
export default function GamingPage() {
  const db = readDB();
  const gaming = db.events.filter((e: any) => e.category === "Gaming & E-Sports");
  const iq = db.events.filter((e: any) => e.category === "IQ / Logical Thinking");
  const logic = db.challenges.filter((c: any) => (c.category || "").toLowerCase().includes("logic"));
  const totals = new Map<string, number>();
  for (const p of db.points) totals.set(p.userId, (totals.get(p.userId) || 0) + p.points);
  const board = [...totals.entries()].map(([id, points]) => ({ user: db.users.find((u: any) => u.id === id), points })).filter((r) => r.user).sort((a, b) => b.points - a.points).slice(0, 5);
  return (
    <div className="space-y-8">
      <SectionHeading eyebrow="Play · Strategize · Reason" title="Gaming + IQ Arena" sub="E-sports squads, strategy nights, trivia and IQ/logic challenges. Join an event, solve logic challenges, climb the board." status={{ label: `${gaming.length} gaming · ${iq.length} IQ`, tone: "violet" }} />
      <GlassCard className="p-5" glow>
        <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">Arena Leaderboard (top 5)</p>
        <div className="mt-2 grid gap-1 text-sm">{board.map((r: any, i: number) => (<div key={r.user.id} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>#{i + 1} {r.user.name}</span><b className="text-cyanx">{r.points} pts</b></div>))}{board.length === 0 && <p className="text-sm text-muted">No scores yet — join a squad night.</p>}</div>
        <a href="/leaderboard" className="mt-3 inline-block text-xs text-cyanx">Full leaderboard →</a>
      </GlassCard>
      <section className="space-y-3"><h2 className="flex items-center gap-2 font-display text-xl font-bold">Gaming nights <span className="chip">{gaming.length}</span></h2>
        {gaming.length === 0 ? <div className="glass p-6 text-sm text-muted">No gaming events live. Organizers publish them in Event Center.</div> : (
          <div className="grid gap-4 md:grid-cols-2">{gaming.map((e: any) => (
            <GlassCard key={e.id} className="p-5" glow>
              <div className="flex items-center justify-between gap-2"><p className="chip">{e.category}</p><StatusDot label={`${e.registered}/${e.capacity} in`} tone="green" /></div>
              <h2 className="mt-2 font-bold">{e.title}</h2><p className="text-sm text-muted">{e.description}</p>
              <p className="text-xs text-muted">{e.date} · {e.venue}</p><a href={`/events/${e.id}`} className="btn-primary mt-3 !text-xs">Join squad</a>
            </GlassCard>))}
          </div>)}
      </section>
      <section className="space-y-3"><h2 className="flex items-center gap-2 font-display text-xl font-bold">IQ / Strategy / Trivia <span className="chip">{iq.length} events · {logic.length} logic challenges</span></h2>
        {iq.length === 0 && logic.length === 0 ? <div className="glass p-6 text-sm text-muted">IQ nights and logic challenges will appear here once published.</div> : (
          <div className="grid gap-4 md:grid-cols-2">
            {iq.map((e: any) => (
              <GlassCard key={e.id} className="p-5">
                <div className="flex items-center justify-between gap-2"><p className="chip">{e.category}</p><StatusDot label={e.status} tone="blue" /></div>
                <h2 className="mt-2 font-bold">{e.title}</h2><p className="text-sm text-muted">{e.description}</p>
                <p className="text-xs text-muted">{e.date} · {e.venue} · {e.registered}/{e.capacity}</p><a href={`/events/${e.id}`} className="btn-ghost mt-3 !text-xs">Open event →</a>
              </GlassCard>))}
            {logic.map((c: any) => (
              <GlassCard key={c.id} className="p-5">
                <div className="flex items-center justify-between gap-2"><p className="chip">{c.difficulty} · {c.points} pts</p><StatusDot label="Solve in arena" tone="amber" /></div>
                <h2 className="mt-2 font-bold">{c.title}</h2><p className="text-sm text-muted">{c.description}</p>
                <a href="/coding" className="btn-primary mt-3 !text-xs">Solve in coding arena</a>
              </GlassCard>))}
          </div>)}
      </section>
    </div>
  );
}
