import { readDB } from "@/lib/db";
import Link from "next/link";
import { Medal } from "lucide-react";
export const dynamic = "force-dynamic";

/** Public member profile — only shows what the student configured as public. */
export default function MemberProfilePage({ params }: { params: { id: string } }) {
  const db = readDB();
  const u: any = db.users.find((x: any) => x.id === params.id && x.isActive !== false);
  if (!u) {
    return (
      <div className="glass p-10 text-center">
        <p className="font-display text-xl font-bold">Member not found</p>
        <p className="mt-2 text-sm text-muted">This profile may be private or removed.</p>
        <Link href="/members" className="btn-primary mt-6 !px-4 !py-2 !text-xs">Back to members</Link>
      </div>
    );
  }
  const pts = db.points.filter((p: any) => p.userId === u.id).reduce((s: number, p: any) => s + p.points, 0);
  const badges = db.badges.filter((b: any) => b.userId === u.id);
  const certs = db.certificates.filter((c: any) => c.studentId === u.id && c.status === "valid");
  const showStats = u.privacy?.showStats !== false;
  return (
    <div className="space-y-6">
      <div className="glass relative overflow-hidden p-8">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyanx/15 blur-[80px]" />
        <div className="flex flex-wrap items-center gap-6">
          <span className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-electric to-cyanx font-display text-3xl font-bold shadow-glow">
            {u.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <p className="chip">{u.role.replace("_", " ")}</p>
            <h1 className="mt-2 font-display text-3xl font-bold">{u.name}</h1>
            <p className="text-sm text-muted">{u.department} · {u.semester}</p>
          </div>
        </div>
        {u.bio && <p className="mt-4 text-slate-200">{u.bio}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {[["Points", showStats ? pts : undefined], ["Badges", badges.length], ["Certificates", certs.length]].map(([k, v]) => (
            <span key={k as string} className="chip">{k}: {v === undefined ? "private" : v}</span>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass p-6">
          <h2 className="font-display text-xl font-bold">Skills</h2>
          {u.skills?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">{u.skills.map((s: string, i: number) => <span key={i} className="chip">#{s}</span>)}</div>
          ) : <p className="mt-3 text-sm text-muted">No skills shared yet.</p>}
          {badges.length > 0 && (
            <>
              <h2 className="mt-6 font-display text-xl font-bold">Badges</h2>
              <div className="mt-3 flex flex-wrap gap-2">{badges.map((b: any) => <span key={b.id} className="chip"><Medal size={12} className="inline text-amber-300" /> {b.name}</span>)}</div>
            </>
          )}
        </section>
        <section className="glass p-6">
          <h2 className="font-display text-xl font-bold">Achievements</h2>
          {certs.length ? (
            <div className="mt-3 grid gap-2 text-sm">
              {certs.slice(0, 6).map((c: any) => (
                <div key={c.id} className="rounded-xl border border-white/10 p-3">
                  <p className="font-semibold">{c.event}</p>
                  <p className="text-xs text-muted">{c.date} · {c.certId}</p>
                </div>
              ))}
            </div>
          ) : <p className="mt-3 text-sm text-muted">No public achievements yet.</p>}
        </section>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/members" className="btn-ghost !px-4 !py-2 !text-xs">All members</Link>
        <Link href="/leaderboard" className="btn-ghost !px-4 !py-2 !text-xs">Leaderboard</Link>
      </div>
      <div className="glass p-6">
        <h2 className="font-display text-xl font-bold">Public profile</h2>
        <p className="mt-2 text-sm text-muted">
          Only configurable public fields appear here. Email and private stats stay hidden unless the member opts in — <Link href="/dashboard" className="text-cyanx">manage your profile</Link>.
        </p>
      </div>
    </div>
  );
}