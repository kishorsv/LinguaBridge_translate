import { readDB } from "@/lib/db";
import { stats } from "@/lib/gamify";
import Link from "next/link";
import { CalendarDays, Trophy, Users, Rocket, Sparkles, ArrowRight, FlaskConical, Gamepad2, Brain } from "lucide-react";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import StatusDot from "@/components/premium/StatusDot";
export const dynamic = "force-dynamic";
/** PHASE 2.1 — cinematic hero + command center. All numbers from live DB. No fake numbers. */
export default function Home() {
  const db = readDB();
  const s = stats();
  const upcoming = db.events.filter((e: any) => e.status === "published").sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const nextW = upcoming.find((e: any) => e.category === "Technical Workshops") || db.workshops[0] || upcoming[0];
  const nextHack = db.hackathons.find((h: any) => h.status === "active") || db.hackathons.find((h: any) => h.status === "upcoming");
  const activeChallenge = db.challenges[0];
  const latestProject = db.projects.filter((p: any) => p.status === "approved").slice(-1)[0];
  const latestAnn = db.announcements.slice(-1)[0];
  const heroStats = [
    { icon: Users, label: "Students", value: s.members, hint: "registered members" },
    { icon: FlaskConical, label: "Workshops", value: s.workshops, hint: "hands-on labs" },
    { icon: Rocket, label: "Hackathons", value: s.hackathons, hint: "sprints run" },
    { icon: Sparkles, label: "Projects", value: s.projects, hint: "approved builds" },
    { icon: Trophy, label: "Tech Talks", value: s.techTalks, hint: "senior-junior sessions" },
  ];
  const upcoming4 = upcoming.slice(0, 4);
  const ann3 = db.announcements.slice(-3).reverse();
  const commandCardsEh = [
    {
      eyebrow: "Upcoming Event",
      title: upcoming[0]?.title || "No public events yet",
      meta: upcoming[0] ? `${upcoming[0].date} · ${upcoming[0].time} · ${upcoming[0].venue}` : "Organizers publish from admin console.",
      href: "/events",
      cta: "View events",
      status: { label: "Live in DB", tone: "green" as const },
    },
    {
      eyebrow: "Next Workshop",
      title: nextW?.title || "No workshops scheduled",
      meta: nextW ? `${nextW.date || ""} · ${nextW.time || ""} · ${nextW.venue || ""}`.trim() : "Monthly second-week labs appear here.",
      href: "/workshops",
      cta: "Open workshops",
      status: { label: "Hands-on", tone: "blue" as const },
    },
    {
      eyebrow: "Active Challenge",
      title: activeChallenge?.title || "No coding challenges posted",
      meta: activeChallenge ? `${activeChallenge.difficulty} · +${activeChallenge.points} pts · ${activeChallenge.category}` : "Coding arena challenges appear here.",
      href: "/coding",
      cta: "Solve now",
      status: { label: "Earn points", tone: "amber" as const },
    },
    {
      eyebrow: "Latest Project",
      title: latestProject?.name || "No approved projects yet",
      meta: latestProject ? `${latestProject.category} · ${(latestProject.technologies || []).join(", ")}` : "Submit the first build for review.",
      href: "/projects",
      cta: "Showcase",
      status: { label: "Approved", tone: "violet" as const },
    },
    {
      eyebrow: "Community Announcement",
      title: latestAnn?.title || "No announcements yet",
      meta: latestAnn?.body || "Deadlines and results appear here.",
      href: "/announcements",
      cta: "All announcements",
      status: { label: "Latest", tone: "amber" as const },
    },
  ];
  return (


    <div className="space-y-12">
      <section className="glass animate-fade-up relative overflow-hidden p-8 shadow-card sm:p-12">
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-electric/20 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyanx/20 blur-[100px]" />
        <p className="chip">Official student-led technical + social community</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">Learn Together. <span className="bg-gradient-to-r from-electric to-cyanx bg-clip-text text-transparent">Build Together.</span> Uplift Together.</h1>
        <p className="mt-4 max-w-2xl text-slate-300">A student-led technical and social community focused on practical skills, innovation, collaboration, and industry readiness.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/events" className="btn-primary">Explore Events <ArrowRight size={16} /></Link>
          <Link href="/register" className="btn-ghost">Join Community</Link>
        </div>
      </section>
      <section aria-label="Live community statistics">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="font-display text-xl font-bold">Live community pulse</h2>
          <StatusDot label="Synced with database" tone="green" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {heroStats.map((c) => (
            <GlassCard key={c.label} className="p-5" glow>
              <c.icon className="text-cyanx" size={20} />
              <p className="mt-2 font-display text-3xl font-bold"><AnimatedNumber value={c.value} /></p>
              <p className="text-sm font-semibold">{c.label}</p>
              <p className="text-xs text-muted">{c.hint} · live DB</p>
            </GlassCard>
          ))}
        </div>
      </section>
      <section aria-label="Community command center" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="chip">Command Center</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">What&apos;s happening now</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">Every card is driven by live database records.</p>
          </div>
          <Link href="/dashboard" className="btn-ghost !text-xs">Open my dashboard</Link>
        </div>
        <p className="chip">Official student-led technical + social community</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">Learn Together. <span className="bg-gradient-to-r from-electric to-cyanx bg-clip-text text-transparent">Build Together.</span> Uplift Together.</h1>
        <p className="mt-4 max-w-2xl text-slate-300">A student-led technical and social community focused on practical skills, innovation, collaboration, and industry readiness.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/events" className="btn-primary">Explore Events <ArrowRight size={16} /></Link>
          <Link href="/register" className="btn-ghost">Join Community</Link>
        </div>
      </section>
      <section aria-label="Live community statistics">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="font-display text-xl font-bold">Live community pulse</h2>
          <StatusDot label="Synced with database" tone="green" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {heroStats.map((c) => (
            <GlassCard key={c.label} className="p-5" glow>
              <c.icon className="text-cyanx" size={20} />
              <p className="mt-2 font-display text-3xl font-bold"><AnimatedNumber value={c.value} /></p>
              <p className="text-sm font-semibold">{c.label}</p>
              <p className="text-xs text-muted">{c.hint} - live DB</p>
            </GlassCard>
          ))}
        </div>
      </section>
      <section aria-label="Community command center" className="space-y-4">
        <div>
          <p className="chip">Command Center</p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">What is happening now</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {commandCardsEh.map((c) => (
            <GlassCard key={c.eyebrow} className="p-6" glow>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{c.eyebrow}</p>
                <StatusDot label={c.status.label} tone={c.status.tone} />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug">{c.title}</h3>
              <p className="mt-1 text-xs text-muted">{c.meta}</p>
              <Link href={c.href} className="btn-ghost mt-4 !px-3 !py-1.5 !text-xs">{c.cta}</Link>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}