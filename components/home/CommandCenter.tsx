import Link from "next/link";
import GlassCard from "@/components/premium/GlassCard";
import type { HomeCtx } from "@/lib/home-ctx";
import Reveal from "@/components/premium/Reveal";

export default function CommandCenter({ ctx }: { ctx: HomeCtx }) {
  const { db } = ctx;
  const nextWorkshop =
    db.workshops[0] || db.events.find((e: any) => e.category === "Technical Workshops");
  const activeChallenge =
    db.challenges.find((c: any) => c.status === "published") || db.challenges[0];
  const nextHackathon =
    db.hackathons.find((h: any) => h.status === "upcoming" || h.status === "registration");

  const cards = [
    {
      title: nextWorkshop?.title || "No workshops scheduled",
      meta: nextWorkshop
        ? `${nextWorkshop.date || ""} · ${nextWorkshop.time || ""} · ${nextWorkshop.venue || ""}`.trim()
        : "Second-week monthly labs appear here.",
      href: "/workshops",
      cta: "Open workshops",
    },
    {
      title: activeChallenge?.title || "No coding challenges posted",
      meta: activeChallenge ? `${activeChallenge.difficulty} · +${activeChallenge.points} pts` : "Arena challenges appear here.",
      href: "/coding",
      cta: "Solve now",
    },
    {
      title: nextHackathon?.title || "No hackathons scheduled",
      meta: nextHackathon ? `${nextHackathon.startDate} · ${nextHackathon.teamSize || ""}` : "12–24h real-world sprints.",
      href: "/hackathons",
      cta: "View hackathons",
    },
  ];

  return (
    <Reveal>
      <section className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="chip w-fit">Command Center</p><h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">What&apos;s happening now</h2></div>
          <Link href="/dashboard" className="text-sm text-cyanx">Open my dashboard →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((c) => (
            <GlassCard key={c.title} className="p-5">
              <h3 className="font-display text-lg font-bold leading-snug">{c.title}</h3>
              <p className="mt-1 text-xs text-muted">{c.meta}</p>
              <Link href={c.href} className="btn-ghost mt-3 !px-3 !py-1.5 !text-xs">{c.cta} →</Link>
            </GlassCard>
          ))}
        </div>
      </section>
    </Reveal>
  );
}
