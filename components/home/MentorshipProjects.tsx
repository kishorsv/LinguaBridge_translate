import Link from "next/link";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import type { HomeCtx } from "@/lib/home-ctx";
import Reveal from "@/components/premium/Reveal";

export default function MentorshipProjects({ ctx }: { ctx: HomeCtx }) {
  const { db, cfg } = ctx;
  const mentors = (cfg.mentors || []).slice(0, 6);
  const approvedProjects = db.projects.filter((p: any) => p.status === "approved");

  return (
    <>
      {/* Mentorship */}
      <Reveal delay={0.1}>
        <section className="scroll-mt-24 space-y-6">
          <SectionHeading eyebrow="Mentorship" title="Senior-Junior mentorship" sub="Seniors guide juniors on career, projects and skills. Requests are real and reviewed by mentors." />
          {mentors.length === 0 ? (
            <GlassCard className="p-6"><p className="text-sm text-muted">No mentors listed yet.</p></GlassCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mentors.map((m: any, i: number) => (
                <GlassCard key={i} className="p-5">
                  <h3 className="font-display text-lg font-bold">{m.name}</h3>
                  <p className="mt-1 text-xs text-cyanx">{m.department}</p>
                  <p className="mt-1 text-xs text-muted">{m.expertise || m.topics?.join(", ")}</p>
                  <Link href="/mentorship" className="btn-ghost mt-3 !px-2.5 !py-1.5 !text-xs">Request mentorship →</Link>
                </GlassCard>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* Projects */}
      <Reveal>
        <section className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading eyebrow="Projects" title="Community projects" />
            <Link href="/projects" className="text-sm text-cyanx">Showcase →</Link>
          </div>
          {approvedProjects.length === 0 ? (
            <GlassCard className="p-6"><p className="text-sm text-muted">No approved projects yet. Be the first to submit a build.</p></GlassCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {approvedProjects.slice(-3).reverse().map((p: any) => (
                <GlassCard key={p.id} className="p-5">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{p.category}</p>
                  <h3 className="mt-1 font-display text-lg font-bold">{p.name}</h3>
                  <p className="mt-1 text-xs text-muted line-clamp-2">{p.description}</p>
                  {p.github && <a href={p.github} target="_blank" rel="noreferrer" className="mt-2 block text-xs text-cyanx">GitHub →</a>}
                </GlassCard>
              ))}
            </div>
          )}
        </section>
      </Reveal>
    </>
  );
}
