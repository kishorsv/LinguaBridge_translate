import { readDB } from "@/lib/db";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import { SectionHeading } from "@/components/premium/Section";
export const dynamic = "force-dynamic";
/** PHASE 2.6 — Leaderboard with points / rank / badges. Live DB. */
export default function LeaderboardPage() {
  const db = readDB();
  const totals = new Map<string, number>();
  for (const p of db.points) totals.set(p.userId, (totals.get(p.userId) || 0) + p.points);
  const rows = [...totals.entries()].map(([id, points]) => ({ user: db.users.find((u: any) => u.id === id), points, badges: db.badges.filter((b: any) => b.userId === id) })).filter((r) => r.user).sort((a, b) => b.points - a.points);
  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Monthly contest" title="Community Leaderboard" sub="Live points from workshops, coding, hackathons, projects and service. Badges listed per winner." status={{ label: `${rows.length} ranked`, tone: "amber" }} />
      {rows.length === 0 ? <div className="glass p-10 text-center text-muted">No points yet — be the first on the board!</div> : (<>
        <div className="grid gap-4 md:grid-cols-3">
          {top3.map((r: any, i: number) => (
            <GlassCard key={r.user.id} className="p-6 text-center" glow={i === 0}>
              <p className="text-4xl">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</p>
              <p className="mt-2 font-display text-lg font-bold">{r.user.name}</p>
              <p className="text-xs text-muted">{r.user.department}</p>
              <p className="mt-2 font-display text-3xl font-bold text-cyanx"><AnimatedNumber value={r.points} /></p>
              <p className="text-xs text-muted">points · rank #{i + 1}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">{r.badges.map((b: any) => <span key={b.id} className="chip">{b.icon} {b.name}</span>)}{r.badges.length === 0 && <span className="chip">No badges yet</span>}</div>
            </GlassCard>
          ))}
        </div>
        {rest.length > 0 && (
        <div className="glass overflow-x-auto p-2">
          <table className="table"><thead><tr><th>Rank</th><th>Student</th><th>Dept</th><th>Points</th><th>Badges</th></tr></thead>
            <tbody>{rest.map((r: any, j: number) => (
              <tr key={r.user.id}><td className="font-bold">{j + 4}</td><td>{r.user.name}</td><td className="text-muted">{r.user.department}</td><td className="font-bold text-cyanx">{r.points}</td><td><div className="flex flex-wrap gap-1">{r.badges.map((b: any) => <span key={b.id} className="chip">{b.icon} {b.name}</span>)}{r.badges.length === 0 && <span className="text-muted">—</span>}</div></td></tr>))}
            </tbody></table>
        </div>)}
      </>)}
      <GlassCard className="p-5"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold">External practice resources</p><StatusDot label="Reference only" tone="gray" /></div><p className="mt-1 text-sm text-muted">No live API integration — these are official links students use for extra practice: <a className="text-cyanx" href="https://www.hackerrank.com" target="_blank" rel="noreferrer">HackerRank</a> · <a className="text-cyanx" href="https://leetcode.com" target="_blank" rel="noreferrer">LeetCode</a> · <a className="text-cyanx" href="https://www.codechef.com" target="_blank" rel="noreferrer">CodeChef</a>. Points on this board only come from solves inside this community arena.</p></GlassCard>
    </div>
  );
}
