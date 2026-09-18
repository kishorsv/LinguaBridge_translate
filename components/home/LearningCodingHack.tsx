import Link from "next/link";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import type { HomeCtx } from "@/lib/home-ctx";
import Reveal from "@/components/premium/Reveal";

const LEARNING_TRACKS = [
  { id: "python", name: "Python", desc: "Scripting, data workflows and automation.", icon: "🐍" },
  { id: "web-development", name: "Web Development", desc: "HTML, CSS, React, full-stack builds.", icon: "🌐" },
  { id: "ai-ml", name: "AI / ML", desc: "Machine learning, prompt engineering, generative AI.", icon: "🧠" },
  { id: "dsa", name: "DSA", desc: "Algorithms, problem solving and coding contests.", icon: "⚙️" },
  { id: "career", name: "Career", desc: "LinkedIn, GitHub, roadmaps and placement prep.", icon: "🚀" },
];

export default function LearningCodingHack({ ctx }: { ctx: HomeCtx }) {
  const { db } = ctx;
  const activeChallenge =
    db.challenges.find((c: any) => c.status === "published") || db.challenges[0];
  const nextHackathon =
    db.hackathons.find((h: any) => h.status === "upcoming" || h.status === "registration");

  return (
    <>
      {/* Learning Tracks */}
      <Reveal>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Learning" title="Learning tracks" sub="Self-paced tracks across the tech stack. Tracks are configurable from the admin dashboard." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LEARNING_TRACKS.map((t) => (
              <GlassCard key={t.id} className="p-5">
                <div className="text-xl">{t.icon}</div>
                <h3 className="mt-2 font-display text-base font-bold">{t.name}</h3>
                <p className="mt-1 text-xs text-muted">{t.desc}</p>
                <Link href={`/resources?category=${encodeURIComponent(t.id)}`} className="btn-ghost mt-3 !px-2.5 !py-1 !text-[10px]">Explore</Link>
              </GlassCard>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Coding Challenge */}
      <Reveal delay={0.1}>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Coding Arena" title="Daily challenge" />
          {activeChallenge ? (
            <GlassCard className="p-6 md:p-8">
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{activeChallenge.difficulty} · {activeChallenge.category || "Algorithms"}</p>
              <h3 className="mt-2 font-display text-2xl font-bold">{activeChallenge.title}</h3>
              <p className="mt-2 max-w-2xl text-sm text-muted">{activeChallenge.description}</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs text-muted">+ {activeChallenge.points} pts • {activeChallenge.testHint ? "Hint available" : ""}</span>
                <Link href="/coding" className="btn-primary !px-3 !py-1.5 !text-xs">Solve in arena →</Link>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-6"><p className="text-sm text-muted">No challenges posted yet.</p></GlassCard>
          )}
        </section>
      </Reveal>

      {/* Hackathon Spotlight */}
      <Reveal>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Hackathons" title="Hackathon spotlight" />
          {nextHackathon ? (
            <GlassCard className="p-6 md:p-8">
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{nextHackathon.theme || "Theme"}</p>
              <h3 className="mt-2 font-display text-2xl font-bold">{nextHackathon.title}</h3>
              <p className="mt-2 max-w-2xl text-sm text-muted">{nextHackathon.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                <span>· Team size: {nextHackathon.teamSize || "2-4"}</span>
                <span>· {nextHackathon.startDate} → {nextHackathon.endDate}</span>
              </div>
              <Link href="/hackathons" className="btn-primary mt-4">Enter hackathon →</Link>
            </GlassCard>
          ) : (
            <GlassCard className="p-6"><p className="text-sm text-muted">No hackathons scheduled. Watch announcements.</p></GlassCard>
          )}
        </section>
      </Reveal>
    </>
  );
}
