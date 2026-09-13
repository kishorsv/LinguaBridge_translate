import { readDB } from "@/lib/db";
import Link from "next/link";
import FilterChips from "@/components/premium/FilterChips";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
import { matchesFilter } from "@/lib/filters";
export const dynamic = "force-dynamic";
/** PHASE 2.3 — filtered Event Experience. All data from live DB. */
export default function EventsPage({ searchParams }: { searchParams: { filter?: string; q?: string } }) {
  const filter = searchParams.filter || "All";
  const db = readDB();
  let list = db.events.filter((e: any) => e.status === "published");
  list = list.filter((e: any) => matchesFilter(e.category, filter));
  if (searchParams.q) list = list.filter((e: any) => (e.title + e.description).toLowerCase().includes(searchParams.q!.toLowerCase()));
  list = list.sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Event Center" title="Find your next event" sub="Live events from the database. Filter by track, open details, register." status={{ label: `${list.length} live`, tone: "green" }} />
      <div className="glass p-4">
        <FilterChips active={filter} base="/events" />
        <form className="mt-3 flex flex-wrap gap-2" action="/events" method="get">
          {filter !== "All" && <input type="hidden" name="filter" value={filter} />}
          <input name="q" defaultValue={searchParams.q} placeholder="Search title, venue, speaker…" className="input !w-64" />
          <button className="btn-primary !py-2">Search</button>
        </form>
      </div>
      {list.length === 0 ? <div className="glass p-10 text-center text-muted">No events in this track yet. Try another filter — organizers publish new events regularly.</div> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((e: any) => {
            const left = Math.max(0, e.capacity - e.registered);
            const full = left <= 0;
            return (
              <GlassCard key={e.id} className="p-5" glow={!full}>
                <div className="flex items-center justify-between gap-2"><span className="chip">{e.category}</span><StatusDot label={full ? "Full" : `${left} seats left`} tone={full ? "rose" : left < 15 ? "amber" : "green"} /></div>
                <h2 className="mt-3 font-display text-lg font-bold">{e.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{e.description}</p>
                <dl className="mt-3 grid gap-1 text-xs text-muted">
                  <div><dt className="inline font-semibold text-slate-300">Date · </dt><dd className="inline">{e.date} · {e.time}</dd></div>
                  <div><dt className="inline font-semibold text-slate-300">Venue · </dt><dd className="inline">{e.venue}</dd></div>
                  <div><dt className="inline font-semibold text-slate-300">Speaker · </dt><dd className="inline">{e.speaker || e.organizer}</dd></div>
                  <div><dt className="inline font-semibold text-slate-300">Seats · </dt><dd className="inline">{e.registered}/{e.capacity}</dd></div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">View Details</Link>
                  <Link href={`/events/${e.id}`} className="btn-ghost !px-3 !py-1.5 !text-xs">Register</Link>
                  <a className="btn-ghost !px-3 !py-1.5 !text-xs" href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${e.date.replaceAll("-", "")}/${e.date.replaceAll("-", "")}&details=${encodeURIComponent(e.description)}`} target="_blank" rel="noreferrer">Add to Calendar</a>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
