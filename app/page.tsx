import { readDB } from "@/lib/db";
import { stats } from "@/lib/gamify";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import GlassCard from "@/components/premium/GlassCard";
export const dynamic = "force-dynamic";

/** Premium home: live command center + upcoming events + announcements. All data live DB. */
export default function Home() {
  const db = readDB();
  const s = stats();
  const upcoming = db.events
    .filter((e: any) => e.status === "published")
    .sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const nextW =
    upcoming.find((e: any) => e.category === "Technical Workshops") ||
    db.workshops[0] ||
    upcoming[0];
  const activeChallenge = db.challenges[0];
  const latestProject = db.projects
    .filter((p: any) => p.status === "approved")
    .slice(-1)[0];

  const cards = [
    {
      eyebrow: "Upcoming Event",
      title: upcoming[0]?.title || "No public events yet",
      meta: upcoming[0]
        ? `${upcoming[0].date} · ${upcoming[0].time} · ${upcoming[0].venue}`
        : "Organizers publish from admin console.",
      href: "/events",
      cta: "View events",
    },
    {
      eyebrow: "Next Workshop",
      title: nextW?.title || "No workshops scheduled",
      meta: nextW
        ? `${nextW.date || ""} · ${nextW.time || ""} · ${nextW.venue || ""}`.trim()
        : "Second-week monthly labs appear here.",
      href: "/workshops",
      cta: "Open workshops",
    },
    {
      eyebrow: "Active Challenge",
      title: activeChallenge?.title || "No coding challenges posted",
      meta: activeChallenge
        ? `${activeChallenge.difficulty} · +${activeChallenge.points} pts`
        : "Coding arena challenges appear here.",
      href: "/coding",
      cta: "Solve now",
    },
    {
      eyebrow: "Latest Project",
      title: latestProject?.name || "No approved projects yet",
      meta: latestProject
        ? `${latestProject.category}`
        : "Submit the first build for review.",
      href: "/projects",
      cta: "Showcase",
    },
  ];

  return (
    <div className="space-y-24">
      {/* Command center */}
      <section id="command" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="chip">Command Center</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              What&apos;s happening now
            </h2>
          </div>
          <Link href="/dashboard" className="btn-ghost !text-xs">
            Open my dashboard
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((c) => (
            <GlassCard key={c.eyebrow} className="p-6" glow>
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">
                {c.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug">
                {c.title}
              </h3>
              <p className="mt-1 text-xs text-muted">{c.meta}</p>
              <Link href={c.href} className="btn-ghost mt-4 !px-3 !py-1.5 !text-xs">
                {c.cta} →
              </Link>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 01–10 cinematic dashboard placeholder removed — premium Earth/space background kept via layout. */}

      {/* Upcoming + announcements */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Upcoming events</h2>
            <Link href="/events" className="text-sm text-cyanx">
              View all
            </Link>
          </div>
          {upcoming.slice(0, 4).map((e: any) => (
            <article key={e.id} className="mb-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="chip">{e.category}</p>
              <h3 className="mt-1 font-semibold">{e.title}</h3>
              <p className="mt-1 text-xs text-muted">
                {e.date} · {e.time} · {e.venue}
              </p>
              <div className="mt-2 flex gap-2">
                <Link href={`/events/${e.id}`} className="btn-ghost !px-3 !py-1.5 !text-xs">
                  Details
                </Link>
                <Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">
                  Register
                </Link>
              </div>
            </article>
          ))}
          {upcoming.length === 0 && (
            <p className="text-sm text-muted">No upcoming events yet.</p>
          )}
        </section>
        <aside className="glass p-6">
          <h2 className="font-display text-xl font-bold">Announcements</h2>
          <div className="mt-3 grid gap-3">
            {db.announcements
              .slice(-3)
              .reverse()
              .map((a: any) => (
                <div key={a.id} className="rounded-xl border border-white/10 p-3">
                  <p className="text-xs text-cyanx">{a.tag}</p>
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-sm text-muted">{a.body}</p>
                </div>
              ))}
            {db.announcements.length === 0 && (
              <p className="text-sm text-muted">No announcements yet.</p>
            )}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted">
            <CalendarDays size={14} />
            Next sync: every page load reads the live DB.
          </p>
        </aside>
      </div>
    </div>
  );
}

/** Cinematic home: Vesper hero + live command center + 01–10 dashboard sections. All data live DB. */
export default function Home() {
  const db = readDB();
  const s = stats();
  const upcoming = db.events.filter((e: any) => e.status === "published").sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  const nextW = upcoming.find((e: any) => e.category === "Technical Workshops") || db.workshops[0] || upcoming[0];
  const activeChallenge = db.challenges[0];
  const latestProject = db.projects.filter((p: any) => p.status === "approved").slice(-1)[0];
  const heroStats = [
    { label: "Students", value: s.members },
    { label: "Workshops", value: s.workshops },
    { label: "Hackathons", value: s.hackathons },
    { label: "Projects", value: s.projects },
    { label: "Tech Talks", value: s.techTalks },
  ];
  const cards = [
    { eyebrow: "Upcoming Event", title: upcoming[0]?.title || "No public events yet", meta: upcoming[0] ? `${upcoming[0].date} · ${upcoming[0].time} · ${upcoming[0].venue}` : "Organizers publish from admin console.", href: "/events", cta: "View events" },
    { eyebrow: "Next Workshop", title: nextW?.title || "No workshops scheduled", meta: nextW ? `${nextW.date || ""} · ${nextW.time || ""} · ${nextW.venue || ""}`.trim() : "Second-week monthly labs appear here.", href: "/workshops", cta: "Open workshops" },
    { eyebrow: "Active Challenge", title: activeChallenge?.title || "No coding challenges posted", meta: activeChallenge ? `${activeChallenge.difficulty} · +${activeChallenge.points} pts` : "Coding arena challenges appear here.", href: "/coding", cta: "Solve now" },
    { eyebrow: "Latest Project", title: latestProject?.name || "No approved projects yet", meta: latestProject ? `${latestProject.category}` : "Submit the first build for review.", href: "/projects", cta: "Showcase" },
  ];
  return (
    <div className="space-y-24">
      <CinematicHero stats={heroStats} />

      {/* Command center */}
      <Reveal delay={0.05}>
        <section id="command" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="chip">Command Center</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">What&apos;s happening now</h2>
            </div>
            <Link href="/dashboard" className="btn-ghost !text-xs">Open my dashboard</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {cards.map((c) => (
              <GlassCard key={c.eyebrow} className="p-6" glow>
                <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{c.eyebrow}</p>
                <h3 className="mt-2 font-display text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-1 text-xs text-muted">{c.meta}</p>
                <Link href={c.href} className="btn-ghost mt-4 !px-3 !py-1.5 !text-xs">{c.cta} →</Link>
              </GlassCard>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 01–05 cinematic dashboard */}
      <PortfolioSections />
      {/* 06–10 cinematic dashboard */}
      <PortfolioSections2 />

      {/* Upcoming + announcements */}
      <Reveal delay={0.05}>
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="glass p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Upcoming events</h2>
              <Link href="/events" className="text-sm text-cyanx">View all</Link>
            </div>
            {upcoming.slice(0, 4).map((e: any) => (
              <article key={e.id} className="mb-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="chip">{e.category}</p>
                <h3 className="mt-1 font-semibold">{e.title}</h3>
                <p className="mt-1 text-xs text-muted">{e.date} · {e.time} · {e.venue}</p>
                <div className="mt-2 flex gap-2">
                  <Link href={`/events/${e.id}`} className="btn-ghost !px-3 !py-1.5 !text-xs">Details</Link>
                  <Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">Register</Link>
                </div>
              </article>
            ))}
            {upcoming.length === 0 && <p className="text-sm text-muted">No upcoming events yet.</p>}
          </section>
          <aside className="glass p-6">
            <h2 className="font-display text-xl font-bold">Announcements</h2>
            <div className="mt-3 grid gap-3">
              {db.announcements.slice(-3).reverse().map((a: any) => (
                <div key={a.id} className="rounded-xl border border-white/10 p-3">
                  <p className="text-xs text-cyanx">{a.tag}</p>
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-sm text-muted">{a.body}</p>
                </div>
              ))}
              {db.announcements.length === 0 && <p className="text-sm text-muted">No announcements yet.</p>}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <CalendarDays size={14} /> Next sync: every page load reads the live DB.
            </p>
          </aside>
        </div>
      </Reveal>
    </div>
  );
}