import Link from "next/link";
import { ArrowRight, Sparkles, Users, CalendarDays, Code, Trophy } from "lucide-react";
import type { HomeCtx } from "@/lib/home-ctx";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import Reveal from "@/components/premium/Reveal";
import T from "@/components/i18n/T";

export default function HeroSection({ ctx }: { ctx: HomeCtx }) {
  const { s, cfg } = ctx;
  const philosophy = cfg.tagline || "Learn Together. Build Together. Uplift Together.";

  return (
    <>
      <section className="relative flex min-h-[86vh] flex-col items-center justify-center pt-14 pb-16 text-center md:pt-20">
        {/* Glow behind the headline */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[120px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(47,123,255,.22), rgba(34,211,238,.08) 55%, transparent 75%)",
          }}
        />

        <div className="hero-appear hero-appear--soft relative">
          <p className="badge-cinema">
            <Sparkles />
            <T k="hero.badge" vars={{ community: cfg.communityName }} />
          </p>
        </div>

        {/* Animated headline */}
        <h1 className="mt-8 max-w-5xl font-display text-[2.6rem] font-bold leading-[1.04] tracking-tighter sm:text-6xl md:text-7xl">
          <span className="hero-line" style={{ animationDelay: "80ms" }}>
            <T k="hero.headline1" />
          </span>
          <span
            className="hero-line text-shimmer block"
            style={{ animationDelay: "220ms", textShadow: "0 0 60px rgba(34,211,238,.35)" }}
          >
            <T k="hero.headline2" />
          </span>
        </h1>

        <p
          className="hero-line mt-7 max-w-2xl text-balance text-base text-slate-300 sm:text-lg"
          style={{ animationDelay: "340ms" }}
        >
          <T
            k="hero.description"
            vars={{ description: cfg.description || philosophy }}
          />
        </p>

        <div className="hero-line mt-5 max-w-xl text-sm leading-7 text-slate-400" style={{ animationDelay: "430ms" }}>
          <T k="hero.line1" />
          <br />
          <T k="hero.line2" />
          <br />
          <T k="hero.line3" />
        </div>

        {/* CTAs */}
        <div
          className="hero-line mt-10 flex w-full flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "520ms" }}
        >
          <Link href="/events" className="btn-primary !px-7 !py-3 !text-[15px]">
            <T k="hero.ctaEvents" /> <ArrowRight size={16} />
          </Link>
          <Link href="/register" className="btn-ghost !px-7 !py-3 !text-[15px]">
            <T k="action.joinCommunity" />
          </Link>
        </div>

        {/* Live stats strip */}
        <div
          className="hero-line mt-12 grid w-full max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-sm backdrop-blur-xl sm:grid-cols-4"
          style={{ animationDelay: "620ms" }}
        >
          {[
            { key: "hero.statMembers", icon: <Users size={14} />, value: s.members },
            { key: "hero.statEvents", icon: <CalendarDays size={14} />, value: s.events },
            { key: "hero.statProjects", icon: <Code size={14} />, value: s.projects },
            { key: "hero.statHackathons", icon: <Trophy size={14} />, value: s.hackathons },
          ].map((it) => (
            <div key={it.key} className="flex flex-col items-center gap-1 bg-[#070b18]/70 px-3 py-4">
              <span className="flex items-center gap-1.5 font-display text-xl font-bold text-white">
                <span className="text-cyanx">{it.icon}</span>
                <AnimatedNumber value={it.value} />
              </span>
              <span className="text-[11px] uppercase tracking-widest text-slate-500">
                <T k={it.key} />
              </span>
            </div>
          ))}
        </div>

        {/* Scroll cue */}
        <div className="hero-appear hero-appear--stat mt-12">
          <div className="cue flex h-9 w-5 items-start justify-center rounded-full border border-white/20 p-1.5">
            <span className="h-1.5 w-1 rounded-full bg-cyanx" />
          </div>
        </div>
      </section>

      <Reveal>
        <section id="about" className="scroll-mt-24 space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="chip w-fit">
              <T k="home.philosophyChip" />
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{philosophy}</h2>
            <p className="max-w-2xl text-sm text-muted">
              {/* Admin-authored vision is community DATA — only the shipped
                  default is translated. */}
              {cfg.vision ? cfg.vision : <T k="home.visionFallback" />}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {[
              { icon: "🎓", key: "home.cardWorkshops", descKey: "home.cardWorkshopsDesc" },
              { icon: "⚡", key: "home.cardHackathons", descKey: "home.cardHackathonsDesc" },
              { icon: "🌍", key: "home.cardSocialImpact", descKey: "home.cardSocialImpactDesc" },
              { icon: "💻", key: "home.cardCodingArena", descKey: "home.cardCodingArenaDesc" },
              { icon: "🎤", key: "home.cardTechTalks", descKey: "home.cardTechTalksDesc" },
              { icon: "🤝", key: "home.cardMentorship", descKey: "home.cardMentorshipDesc" },
            ].map((c) => (
              <div key={c.key} className="glass card-hover p-5">
                <div className="text-xl">{c.icon}</div>
                <h3 className="mt-2 font-display text-lg font-bold">
                  <T k={c.key} />
                </h3>
                <p className="mt-1 text-xs text-muted">
                  <T k={c.descKey} />
                </p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>
    </>
  );
}
