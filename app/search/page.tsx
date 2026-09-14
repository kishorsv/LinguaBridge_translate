import { readDB } from "@/lib/db";
import { searchDB } from "@/lib/search";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import Link from "next/link";

export const dynamic = "force-dynamic";

/** PHASE — Global search across events, workshops, hackathons, projects, resources, members, talks, tools, challenges, certificates. */
export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  const db = readDB();
  const hits = q ? searchDB(db, q) : [];
  const counts = new Map<string, number>();
  for (const h of hits) counts.set(h.type, (counts.get(h.type) || 0) + 1);
  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Community-wide"
        title="Search"
        sub="Events, workshops, hackathons, coding challenges, tech talks, AI tools, projects, resources, members and certificates."
        status={q ? { label: `${hits.length} result${hits.length === 1 ? "" : "s"}`, tone: hits.length ? "green" : "amber" } : undefined}
      />
      <GlassCard className="p-4" hover={false}>
        <form action="/search" method="get" role="search" className="flex flex-wrap gap-2">
          <input name="q" defaultValue={q} placeholder='Try "python", "hackathon", "certificate id"…' aria-label="Search query" className="input !w-auto flex-1 min-w-[220px]" autoFocus />
          <button className="btn-primary !py-2">Search</button>
        </form>
        {q && counts.size > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([type, n]) => (
              <span key={type} className="chip">{type} · {n}</span>
            ))}
          </div>
        )}
      </GlassCard>
      {!q && <div className="glass p-10 text-center text-sm text-muted">Type something above — or try the <Link className="text-cyanx" href="/events">Event Center</Link>, <Link className="text-cyanx" href="/members">member directory</Link> or <Link className="text-cyanx" href="/resources">resource library</Link>.</div>}
      {q && hits.length === 0 && <div className="glass p-10 text-center text-sm text-muted">No results for “{q}”. Try shorter words like “ai”, “web”, “cloud” — or browse <Link className="text-cyanx" href="/events">events</Link>.</div>}
      {hits.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {hits.map((h, i) => (
            <GlassCard key={`${h.type}-${i}`} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="chip">{h.type}</span>
                {h.external ? (
                  <a href={h.href} target="_blank" rel="noreferrer" className="text-sm font-semibold text-cyanx hover:underline">{h.title} ↗</a>
                ) : (
                  <Link href={h.href} className="text-sm font-semibold hover:text-cyanx hover:underline">{h.title}</Link>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted">{h.sub}</p>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
