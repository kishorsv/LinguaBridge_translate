"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  Search,
  ArrowUpRight,
  Home as HomeIcon,
  CalendarDays,
  Code2,
  LogIn,
  LogOut,
} from "lucide-react";
import { useI18n } from "@/components/i18n/LanguageProvider";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";

/** Destinations are held as dictionary keys so every label is translatable. */
const LINKS: { key: string; href: string }[] = [
  { key: "nav.home", href: "/" },
  { key: "nav.about", href: "/about" },
  { key: "nav.events", href: "/events" },
  { key: "nav.workshops", href: "/workshops" },
  { key: "nav.hackathons", href: "/hackathons" },
  { key: "nav.coding", href: "/coding" },
  { key: "nav.techTalks", href: "/tech-talks" },
  { key: "nav.community", href: "/members" },
  { key: "nav.leaderboard", href: "/leaderboard" },
  { key: "nav.projects", href: "/projects" },
  { key: "nav.resources", href: "/resources" },
  { key: "nav.achievements", href: "/outcomes" },
  { key: "nav.translate", href: "/translate" },
  { key: "nav.contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const r = useRouter();
  const { t } = useI18n();
  const [me, setMe] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Re-check auth on every route change: this navbar persists across client-side
  // navigations, so without this it would keep showing a stale logged-out state
  // after an in-app sign-in (and keep a stale session after logout).
  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (alive) setMe(d.user || null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const admin = me && me.role !== "STUDENT";

  /** Clears the httpOnly session cookie server-side, then resets client state. */
  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* network hiccup — still clear local state below */
    }
    setMe(null);
    r.push("/");
    r.refresh();
  }
  // LINKS already opens with `nav.home`, so the drawer reuses it directly.
  const drawerLinks = LINKS;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "pt-2" : "pt-3 sm:pt-5"
        }`}
      >
        <nav
          aria-label={t("nav.primary")}
          className={`mx-auto flex h-14 w-[min(100%-1.25rem,88rem)] items-center gap-2 rounded-2xl border px-3 pl-4 backdrop-blur-xl transition-all duration-500 sm:rounded-full sm:pl-5 ${
            scrolled
              ? "border-white/10 bg-[#070b18]/80 shadow-[0_16px_50px_rgba(0,0,0,.5)]"
              : "border-white/[0.08] bg-[#070b18]/40"
          }`}
        >
          {/* Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 font-display font-bold tracking-tight"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyanx shadow-glow">
              <Zap size={17} />
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-[15px] font-bold text-white">TechSprint</span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-cyanx/80">
                {t("brand.tagline")}
              </span>
            </span>
          </Link>
          {/* Primary links — scrollable row so every destination stays visible */}
          <div className="no-scrollbar hidden flex-1 items-center gap-0 overflow-x-auto px-2 text-[13px] font-medium xl:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`nav-link whitespace-nowrap rounded-lg px-2.5 py-1.5 ${
                  isActive(l.href) ? "is-active" : ""
                }`}
              >
                {t(l.key)}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="ml-auto hidden items-center gap-2 xl:flex">
            <form action="/search" role="search" className="mr-1">
              <div className="relative">
                <Search
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  name="q"
                  placeholder={t("action.search")}
                  aria-label={t("action.searchCommunity")}
                  className="input !w-36 !rounded-full !py-1.5 !pl-8 !pr-3 !text-xs !ring-0 xl:!w-44"
                />
              </div>
            </form>
            {me ? (
              <>
                <Link
                  href="/dashboard"
                  className="btn-ghost !px-3.5 !py-1.5 !text-xs"
                >
                  <LayoutDashboard size={14} /> {me.name.split(" ")[0]}
                </Link>
                {admin && (
                  <Link href="/admin" className="btn-primary !px-3.5 !py-1.5 !text-xs">
                    <ShieldCheck size={14} /> {t("action.admin")}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t("action.logOutAria")}
                  className="btn-ghost !px-3 !py-1.5 !text-xs"
                >
                  <LogOut size={14} />{" "}
                  <span className="hidden 2xl:inline">{t("action.logout")}</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-ghost !px-3.5 !py-1.5 !text-xs">
                  {t("action.login")}
                </Link>
                <Link
                  href="/register"
                  className="btn-primary !px-4 !py-1.5 !text-xs"
                >
                  {t("action.joinCommunity")}
                </Link>
              </>
            )}
            <LanguageSwitcher align="right" className="ml-0.5" />
          </div>

          {/* Mobile hamburger */}
          <button
            className="ml-auto rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 xl:hidden"
            aria-label={open ? t("action.closeMenu") : t("action.openMenu")}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </nav>
      </header>
      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-x-3 top-[4.4rem] z-50 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-white/10 bg-[#070b18]/95 p-3 shadow-2xl backdrop-blur-2xl md:hidden">
          <div className="mb-2 flex items-center gap-2">
            <form action="/search" role="search" className="flex-1">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  name="q"
                  className="input !py-2 !pl-9 !text-sm"
                  placeholder={t("action.searchCommunityLong")}
                  aria-label={t("action.searchCommunity")}
                />
              </div>
            </form>
            <LanguageSwitcher variant="full" align="right" />
          </div>
          <nav className="grid gap-0.5 text-[15px] font-medium">
            {drawerLinks.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition ${
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {t(l.key)}
                  <ArrowUpRight size={13} className="text-slate-500" />
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
            {me ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="btn-primary flex-1 justify-center !py-2"
                >
                  {t("action.dashboard")}
                </Link>
                {admin && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="btn-ghost flex-1 justify-center !py-2"
                  >
                    {t("action.admin")}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="btn-ghost flex-1 justify-center !py-2"
                >
                  <LogOut size={14} /> {t("action.logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn-ghost flex-1 justify-center !py-2"
                >
                  {t("action.login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="btn-primary flex-1 justify-center !py-2"
                >
                  {t("action.join")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
      {/* Mobile app-style bottom navigation */}
      <nav
        aria-label={t("nav.quick")}
        className="bottom-nav fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-white/10 bg-[#070b18]/92 px-1 pb-1 pt-1.5 backdrop-blur-2xl md:hidden"
      >
        {[
          { key: "nav.quickHome", href: "/", icon: <HomeIcon size={17} /> },
          { key: "nav.quickEvents", href: "/events", icon: <CalendarDays size={17} /> },
          { key: "nav.quickCoding", href: "/coding", icon: <Code2 size={17} /> },
          {
            key: me ? "nav.me" : "action.login",
            href: me ? "/dashboard" : "/login",
            icon: me ? <LayoutDashboard size={17} /> : <LogIn size={17} />,
          },
        ].map((it) => {
          const active = isActive(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
                active
                  ? "bg-white/[0.08] text-cyanx"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {it.icon}
              {t(it.key)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}