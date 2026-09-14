"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Zap, Menu, X, LayoutDashboard, ShieldCheck, Search } from "lucide-react";

const LINKS = [
  ["About", "/#about"],
  ["Skills", "/#skills"],
  ["Projects", "/#projects"],
  ["Events", "/events"],
  ["Workshops", "/workshops"],
  ["Hackathons", "/hackathons"],
  ["Coding", "/coding"],
  ["Tech Talks", "/tech-talks"],
  ["Leaderboard", "/leaderboard"],
  ["Contact", "/#contact"],
];

export default function Navbar() {
  const [me, setMe] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user || null)).catch(() => {});
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const admin = me && me.role !== "STUDENT";
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${scrolled ? "border-white/10 bg-void/70 shadow-lg backdrop-blur-xl" : "border-white/5 bg-transparent"}`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <span className="hover:scale-105 grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyanx shadow-glow"><Zap size={18} /></span>
          <span className="flex flex-col leading-none">
            <span>KISHOR SV</span>
            <span className="text-[10px] tracking-widest text-muted uppercase">TechSprint OS</span>
          </span>
        </Link>
        <div className="ml-4 hidden flex-1 items-center gap-4 text-sm text-slate-300 lg:flex">
          {LINKS.map(([label, href]) => <Link key={href} href={href} className="transition hover:text-white">{label}</Link>)}
        </div>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <form action="/search" role="search">
            <input name="q" placeholder="Search community…" aria-label="Search community" className="input !w-40 !px-3 !py-1.5 !text-xs xl:!w-52" />
          </form>
          {me ? (<>
            <Link href="/dashboard" className="btn-ghost !px-4 !py-2"><LayoutDashboard size={15} /> {me.name.split(" ")[0]}</Link>
            {admin && <Link href="/admin" className="btn-primary !px-4 !py-2"><ShieldCheck size={15} /> Admin</Link>}
          </>) : (<>
            <Link href="/login" className="btn-ghost !px-4 !py-2">Login</Link>
            <Link href="/register" className="btn-primary !px-4 !py-2">Join Community</Link>
          </>)}
        </div>
        <button className="ml-auto rounded-lg border border-white/10 p-2 lg:hidden" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </nav>
      {open && (
        <div className="border-t border-white/10 bg-void/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="grid gap-1 text-sm">
            {[["Home", "/"], ...LINKS].map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-white/5">{label}</Link>
            ))}
            <form action="/search" role="search" className="mt-2">
              <input name="q" placeholder="Search community…" aria-label="Search community" className="input !py-2 !text-xs" />
            </form>
            <div className="mt-2 flex gap-2">
              {me ? (<><Link href="/dashboard" className="btn-ghost flex-1 justify-center">Dashboard</Link>{admin && <Link href="/admin" className="btn-primary flex-1 justify-center">Admin</Link>}</>)
                : (<><Link href="/login" className="btn-ghost flex-1 justify-center">Login</Link><Link href="/register" className="btn-primary flex-1 justify-center">Join</Link></>)}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}