"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedNumber from "@/components/premium/AnimatedNumber";

type Period = "weekly" | "monthly" | "semester" | "all";

interface Row {
  user: { id: string; name: string; department: string; avatar?: string | null } | undefined;
  points: number;
  badges: { id: string; icon: string; name: string }[];
}

function startOfPeriod(p: Period): Date {
  const n = new Date();
  if (p === "weekly") { const d = new Date(n); d.setDate(n.getDate() - 7); return d; }
  if (p === "monthly") return new Date(n.getFullYear(), n.getMonth(), 1);
  if (p === "semester") { const m = n.getMonth(); return new Date(n.getFullYear(), m < 6 ? 0 : 6, 1); }
  return new Date(0);
}

export default function LeaderboardClient({ users, points, badges }: { users: any[]; points: any[]; badges: any[] }) {
  const [period, setPeriod] = useState<Period>("all");
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const from = startOfPeriod(period);
    const totals = new Map<string, number>();
    for (const p of points) { if (new Date(p.createdAt) >= from) totals.set(p.userId, (totals.get(p.userId) || 0) + p.points); }
    const r: Row[] = [...totals.entries()]
      .map(([id, pts]) => ({ user: users.find((u: any) => u.id === id), points: pts, badges: badges.filter((b: any) => b.userId === id) }))
      .filter((r): r is Row => !!r.user)
      .sort((a, b) => b.points - a.points);
    setRows(r);
  }, [period, users, points, badges]);

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);
  const periods: { key: Period; label: string }[] = [
    { key: "weekly", label: "This Week" },
    { key: "monthly", label: "This Month" },
    { key: "semester", label: "This Semester" },
    { key: "all", label: "All Time" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {periods.map((p) => (
          <button key={p.key} onClick={() => setPeriod(p.key)} className={`chip ${period === p.key ? "!bg-electric/20 !text-electric" : ""}`}>{p.label}</button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="glass p-10 text-center text-muted">No points recorded for this period yet.</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {top3.map((r, i) => (
              <GlassCard key={r.user!.id} className="p-6 text-center" glow={i === 0}>
                <p className="text-4xl">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</p>
                <p className="mt-2 font-display text-lg font-bold">{r.user!.name}</p>
                <p className="text-xs text-muted">{r.user!.department}</p>
                <p className="mt-2 font-display text-3xl font-bold text-cyanx"><AnimatedNumber value={r.points} /></p>
                <p className="text-xs text-muted">points · rank #{i + 1}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-1">{r.badges.map((b: { id: string; icon: string; name: string }) => <span key={b.id} className="chip">{b.icon} {b.name}</span>)}{r.badges.length === 0 && <span className="chip">No badges yet</span>}</div>
              </GlassCard>
            ))}
          </div>
          {rest.length > 0 && (
            <div className="glass overflow-x-auto p-2">
              <table className="table"><thead><tr><th>Rank</th><th>Student</th><th>Dept</th><th>Points</th><th>Badges</th></tr></thead>
                <tbody>{rest.map((r, j) => (
                  <tr key={r.user!.id}><td className="font-bold">{j + 4}</td><td>{r.user!.name}</td><td className="text-muted">{r.user!.department}</td><td className="font-bold text-cyanx">{r.points}</td><td><div className="flex flex-wrap gap-1">{r.badges.map((b: { id: string; icon: string; name: string }) => <span key={b.id} className="chip">{b.icon} {b.name}</span>)}{r.badges.length === 0 && <span className="text-muted">—</span>}</div></td></tr>))}
                </tbody></table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
