import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
import HackathonTeams from "@/components/hackathon/HackathonTeams";
/** PHASE 2.5+ — Hackathon Center with team formation. Live DB only. */
export default function HackathonsPage() {
  const db = readDB();
  const upcoming = db.hackathons.filter((h: any) => h.status === "upcoming");
  const active = db.hackathons.filter((h: any) => h.status === "active");
  const done = db.hackathons.filter((h: any) => h.status === "completed");
  const secs: [string, any[], "green" | "amber" | "blue" | "violet"][] = [
    ["Registration Open", upcoming, "green"],
    ["Live", active, "amber"],
    ["Completed + Winners", done, "violet"],
  ];
  return (
    <div className="space-y-8">
      <SectionHeading eyebrow="12–24 hr sprints" title="Hackathon Center" sub="Themes, problem statements, rules, timeline, teams, mentors, judges, submissions and results." status={{ label: `${db.hackathons.length} hackathons`, tone: "amber" }} />
      <HackathonTeams hackathons={db.hackathons.map((h: any) => ({ id: h.id, title: h.title, status: h.status, teamSize: h.teamSize }))} allUsers={db.users.map((u: any) => ({ id: u.id, name: u.name }))} />
      {secs.map(([t, list, tone]) => (
        <section key={t}><h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold">{t} <span className="chip">{list.length}</span></h2>
          {list.length === 0 ? <div className="glass p-6 text-sm text-muted">No {t.toLowerCase()} hackathons right now.</div> : (
            <div className="grid gap-4 md:grid-cols-2">{list.map((h: any) => (
              <GlassCard key={h.id} className="p-5" glow={t !== "Completed + Winners"}>
                <div className="flex items-center justify-between gap-2"><p className="chip">{h.teamSize} per team</p><StatusDot label={t === "Live" ? "Live now" : t === "Registration Open" ? "Registration open" : "Completed"} tone={tone} /></div>
                <h3 className="mt-2 font-display font-bold">{h.title}</h3>
                <p className="text-sm text-muted">Theme: {h.theme}</p>
                <p className="mt-1 text-sm">{h.description}</p>
                <p className="mt-1 text-xs text-muted">Timeline: {h.startDate} → {h.endDate} · {h.venue}</p>
                <p className="mt-2 text-xs text-muted">Problems: {(h.problemStatements || []).join(" · ")}</p>
                {(h.rules?.length > 0 || h.mentors?.length > 0 || h.judges?.length > 0) && (
                  <div className="mt-2 grid gap-1 text-xs text-muted">
                    {h.rules?.length > 0 && <p><b className="text-slate-300">Rules:</b> {h.rules.join(" · ")}</p>}
                    {h.mentors?.length > 0 && <p><b className="text-slate-300">Mentors:</b> {h.mentors.join(", ")}</p>}
                    {h.judges?.length > 0 && <p><b className="text-slate-300">Judges:</b> {h.judges.join(", ")}</p>}
                  </div>
                )}
                {h.winners?.length > 0 && <div className="mt-2 rounded-xl bg-yellow-400/10 p-2 text-xs">Winners: {h.winners.map((w: any) => `${w.team} (${w.project})`).join(", ")}</div>}
                <p className="mt-2 text-xs text-muted">{h.registrations || 0} registrations · Teams form below.</p>
              </GlassCard>))}</div>)}
        </section>
      ))}
    </div>
  );
}
