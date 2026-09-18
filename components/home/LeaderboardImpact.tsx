import Link from "next/link";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import { SectionHeading, StatTile } from "@/components/premium/Section";
import type { HomeCtx } from "@/lib/home-ctx";
import Reveal from "@/components/premium/Reveal";

export default function LeaderboardImpact({ ctx }: { ctx: HomeCtx }) {
  const { db, s, lb } = ctx;

  return (
    <>
      {/* Leaderboard */}
      <Reveal delay={0.1}>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Leaderboard" title="Top contributors" />
          <GlassCard className="p-4">
            <table className="table">
              <thead>
                <tr><th>#</th><th>Student</th><th>Points</th></tr>
              </thead>
              <tbody>
                {lb.slice(0, 6).map((row: any, i: number) => (
                  <tr key={row.user.id}>
                    <td className="text-xs"><AnimatedNumber value={i + 1} /></td>
                    <td className="text-sm">{row.user.name}</td>
                    <td className="text-xs"><AnimatedNumber value={row.points} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Link href="/leaderboard" className="btn-ghost mt-4 !text-xs">Full leaderboard</Link>
          </GlassCard>
        </section>
      </Reveal>

      {/* Achievements */}
      <Reveal>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Achievements" title="Badges earned" />
          {db.badges.length === 0 ? (
            <GlassCard className="p-6"><p className="text-sm text-muted">No badges earned yet. Participate in events to earn them.</p></GlassCard>
          ) : (
            <div className="flex flex-wrap gap-3">
              {db.badges.slice(-12).reverse().map((b: any) => (
                <span key={b.id} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs">
                  <span>{b.icon || "🏅"}</span> {b.name}
                </span>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* Impact */}
      <Reveal delay={0.1}>
        <section className="scroll-mt-24 space-y-8">
          <SectionHeading eyebrow="Impact" title="Community impact" sub="Real values from the live database." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Students Engaged" value={s.members} hint="active members" accent />
            <StatTile label="Events Conducted" value={s.events} hint="total events" />
            <StatTile label="Projects Built" value={s.projects} hint="approved projects" />
            <StatTile label="Certificates" value={s.certificates} hint="issued to date" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Members served", value: s.members },
              { label: "Events", value: s.events },
              { label: "Hackathons", value: s.hackathons },
              { label: "Workshops", value: s.workshops },
            ].map((it) => (
              <GlassCard key={it.label} className="p-4 text-center">
                <AnimatedNumber value={it.value} />
                <p className="mt-1 text-xs text-muted">{it.label}</p>
              </GlassCard>
            ))}
          </div>
        </section>
      </Reveal>
    </>
  );
}
