import Link from "next/link";
import { Github, Linkedin, Mail, Zap } from "lucide-react";
import { getSettings } from "@/lib/settings";
import T from "@/components/i18n/T";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";

/**
 * Footer navigation. Titles and labels are dictionary KEYS — this is a server
 * component, so the <T /> helper does the translating. Add `nav.translate`
 * below and the LinguaBridge tool appears in the footer too.
 */
const COLUMNS: [string, [string, string][]][] = [
  [
    "footer.explore",
    [
      ["nav.events", "/events"],
      ["nav.workshops", "/workshops"],
      ["nav.hackathons", "/hackathons"],
      ["footer.codingArena", "/coding"],
      ["nav.projects", "/projects"],
    ],
  ],
  [
    "footer.grow",
    [
      ["footer.career", "/career"],
      ["footer.aiTools", "/ai-tools"],
      ["nav.techTalks", "/tech-talks"],
      ["nav.resources", "/resources"],
      ["nav.leaderboard", "/leaderboard"],
    ],
  ],
  [
    "footer.community",
    [
      ["footer.aboutWings", "/about"],
      ["footer.members", "/members"],
      ["footer.announcements", "/announcements"],
      ["footer.socialImpact", "/social-impact"],
      ["footer.impact", "/outcomes"],
      ["nav.translate", "/translate"],
      ["nav.contact", "/contact"],
    ],
  ],
];

export default function Footer() {
  const cfg = getSettings();
  const socials = [
    cfg.github && { label: "GitHub", href: cfg.github, icon: <Github size={15} /> },
    cfg.linkedin && {
      label: "LinkedIn",
      href: cfg.linkedin,
      icon: <Linkedin size={15} />,
    },
    cfg.contactEmail && {
      label: "Email",
      href: `mailto:${cfg.contactEmail}`,
      icon: <Mail size={15} />,
    },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode }[];

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050812]/80 backdrop-blur-xl">
      <div className="section-rule absolute inset-x-0 top-0" />
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyanx shadow-glow">
                <Zap size={17} />
              </span>
              <span className="font-display text-lg font-bold">
                {cfg.communityName}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-muted">
              {cfg.tagline || "Learn Together. Build Together. Uplift Together."}
            </p>
            <p className="mt-3 max-w-xs text-xs text-slate-500">
              <T k="footer.blurb" vars={{ department: cfg.department }} />
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:-translate-y-0.5 hover:border-electric/50 hover:text-cyanx"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          {COLUMNS.map(([titleKey, items]) => {
            // The heading holds the translated name and the <nav> landmark
            // points at it, so no server-side translator is needed for aria.
            const headingId = `footer-${titleKey.replace(/\./g, "-")}`;
            return (
              <nav key={titleKey} aria-labelledby={headingId}>
                <p
                  id={headingId}
                  className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400"
                >
                  <T k={titleKey} />
                </p>
                <div className="grid gap-2.5 text-sm">
                  {items.map(([labelKey, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="w-fit text-slate-400 transition hover:text-cyanx"
                    >
                      <T k={labelKey} />
                    </Link>
                  ))}
                </div>
              </nav>
            );
          })}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pb-20 pt-5 text-xs text-slate-500 sm:px-6 md:pb-5">
          <p>
            <T
              k="footer.rights"
              vars={{ year: new Date().getFullYear(), community: cfg.communityName }}
            />
          </p>
          <div className="flex flex-wrap items-center gap-3 text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-full w-full animate-ping rounded-full bg-cyanx/70" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-cyanx" />
              </span>
              <T k="footer.studentLed" />
            </span>
            <span className="hidden text-slate-600 sm:inline">·</span>
            <span className="hidden sm:inline">
              <T k="footer.certNote" />
            </span>
          </div>
          {/* Language picker also lives here: reaching it never requires the menu. */}
          <LanguageSwitcher align="left" />
        </div>
      </div>
    </footer>
  );
}
