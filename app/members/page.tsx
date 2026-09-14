import { readDB } from "@/lib/db";
import Link from "next/link";
import { Users } from "lucide-react";
export const dynamic = "force-dynamic";

/** Public member directory — privacy-aware (points hidden when the student opts out). */
export default function MembersPage() {
  const db = readDB();
  const totals = new Map<string, number>();
  for (const p of db.points) totals.set(p.userId, (totals.get(p.userId) || 0) + p.points);
  const members = db.users
    .filter((u: any) => u.isActive !== false)
    .sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Community Members</h1>
        <p className="text-muted">Public member directory. Privacy is respected — stats are hidden for members who opt out.</p>
      </div>
      {members.length === 0 ? (
        <div className="glass p-10 text-center text-muted">No public members yet.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {members.map((u: any) => {
            const pts = totals.get(u.id) || 0;
            const show = u.privacy?.showStats !== false;
            return (
              <Link key={u.id} href={`/member/${u.id}`} className="glass card-hover p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-electric to-cyanx font-bold">
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-bold">{u.name}</p>
                    <p className="text-xs text-muted">{u.department} · {u.semester}</p>
                  </div>
                </div>
                {u.role !== "STUDENT" && <p className="chip mt-2">{u.role.replace("_", " ")}</p>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {(u.skills || []).slice(0, 3).map((s: string, i: number) => <span key={i} className="text-[10px] text-cyanx">#{s}</span>)}
                </div>
                <p className="mt-2 text-xs text-muted">{show ? `${pts} community points` : "Stats private"}</p>
              </Link>
            );
          })}
        </div>
      )}
      <p className="flex items-center gap-2 text-xs text-muted"><Users size={14} /> {members.length} active members · <Link href="/leaderboard" className="text-cyanx">leaderboard</Link></p>
    </div>
  );
}