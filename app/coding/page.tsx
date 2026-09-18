"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
/** PHASE 2.6 — Coding + Logic arena with points/rank/badges surface. Live DB. */
export default function CodingPage() {
  const [data, setData] = useState<any>({ challenges: [] });
  const [board, setBoard] = useState<any>({ leaderboard: [] });
  const [code, setCode] = useState<Record<string, string>>({});
  const [out, setOut] = useState("");
  useEffect(() => { fetch("/api/content").then((r) => r.json()).then(setData); fetch("/api/leaderboard").then((r) => r.json()).then(setBoard).catch(() => {}); }, []);
  async function submit(id: string) {
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "submit-code", challengeId: id, code: code[id] || "", language: "python" }) });
    const d = await r.json();
    setOut(r.ok ? (d.passed ? ` Passed! +${d.points} points added to leaderboard.` : " Received. Add more logic (20+ chars) to pass.") : " " + d.error);
  }
  const groups = ["Beginner", "Intermediate", "Advanced"];
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Points · Rank · Badges" title="Coding Arena" sub="HackerRank / LeetCode / CodeChef-style practice. External platforms are references only — points here come from your own solves in this arena." status={{ label: `${(data.challenges || []).length} live`, tone: "green" }} />
      <GlassCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">Monthly Contest Leaderboard</p><a href="/leaderboard" className="text-xs text-cyanx">Full board →</a></div>
        <div className="mt-2 grid gap-1 text-sm">{(board.leaderboard || []).slice(0, 5).map((r: any, i: number) => (<div key={`${r.rank}-${r.name}-${i}`} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>#{r.rank} {r.name}</span><b className="text-cyanx">{r.points} pts · {r.badges} badges</b></div>))}{(board.leaderboard || []).length === 0 && <p className="text-sm text-muted">No ranked solvers yet — be first.</p>}</div>
      </GlassCard>
      {out && <p role="status" className="glass p-3 text-sm">{out}</p>}
      {groups.map((g) => (
        <section key={g} className="space-y-3">
          <h2 className="font-display text-xl font-bold">{g}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {(data.challenges || []).filter((c: any) => c.difficulty === g).map((c: any) => (
              <GlassCard key={c.id} className="p-5" glow>
                <div className="flex items-center justify-between gap-2"><span className="chip">{c.category}</span><StatusDot label={`+${c.points} pts`} tone="amber" /></div>
                <h3 className="mt-2 font-bold">{c.title}</h3>
                <p className="text-sm text-muted">{c.description}</p>
                <p className="mt-1 text-xs text-muted">Hint: {c.testHint}</p>
                <label className="label mt-3">Your solution (Python)</label>
                <textarea className="input font-mono" rows={5} value={code[c.id] || ""} onChange={(e) => setCode({ ...code, [c.id]: e.target.value })} placeholder="def solve(): ..." />
                <button onClick={() => submit(c.id)} className="btn-primary mt-3 !text-xs">Run &amp; submit</button>
              </GlassCard>
            ))}
          </div>
        </section>
      ))}
      {(!data.challenges || data.challenges.length === 0) && <div className="glass p-10 text-center text-muted">Loading challenges…</div>}
    </div>
  );
}
