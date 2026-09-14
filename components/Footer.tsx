import Link from "next/link";
export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-void/80 backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold">TechSprint Community</p>
          <p className="mt-2 text-sm text-muted">Learn Together. Build Together. Uplift Together. A student-led technical &amp; social community hub.</p>
          <p className="mt-3 text-xs text-muted">Demo data is clearly marked. Production uses real database records.</p>
        </div>
        <nav aria-label="Explore"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Explore</p>
          <div className="grid gap-2 text-sm text-slate-300">
            <Link href="/events">Events</Link><Link href="/workshops">Workshops</Link><Link href="/hackathons">Hackathons</Link><Link href="/coding">Coding Arena</Link><Link href="/projects">Projects</Link>
          </div></nav>
        <nav aria-label="Grow"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Grow</p>
          <div className="grid gap-2 text-sm text-slate-300">
            <Link href="/career">LinkedIn + GitHub Hub</Link><Link href="/ai-tools">AI Tool Explorer</Link><Link href="/tech-talks">Tech Talks</Link><Link href="/resources">Resources</Link><Link href="/leaderboard">Leaderboard</Link>
          </div></nav>
        <nav aria-label="Community"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Community</p>
          <div className="grid gap-2 text-sm text-slate-300">
            <Link href="/about">Governance &amp; Team</Link><Link href="/members">Member Directory</Link><Link href="/contact">Contact</Link><Link href="/search">Search</Link><Link href="/outcomes">Impact</Link><Link href="/social-impact">Social Impact</Link><Link href="/announcements">Announcements</Link><Link href="/verify/CERT-2026-001">Verify Certificate</Link>
          </div></nav>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-muted">© {new Date().getFullYear()} TechSprint Student Community · Built for learning · Certificates are community recognitions unless institution-approved.</div>
    </footer>
  );
}
