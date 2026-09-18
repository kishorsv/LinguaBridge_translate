import { readDB } from "@/lib/db";
import Link from "next/link";
import FilterChips from "@/components/premium/FilterChips";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
import { matchesFilter } from "@/lib/filters";
import { CalendarDays, MapPin, User, ArrowUpRight } from "lucide-react";
export const dynamic = "force-dynamic";

function daysUntil(date: string) {
  const d = new Date(`${date}T23:59:59`);
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

/** Premium event platform experience — all data live from the DB. */
export default function EventsPage({ searchParams }: { searchParams: { filter?: string; q?: string } }) {
  const filter = searchParams.filter || "All";
  const db = readDB();
  let list = db.events.filter((e: any) => e.status === "published");
  list = list.filter((e: any) => matchesFilter(e.category, filter));
  if (searchParams.q) list = list.filter((e: any) => (e.title + e.description).toLowerCase().includes(searchParams.q!.toLowerCase()));
  list = list.sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date));

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Event Center"
        title="Find your next event"
        sub="Live events from the database. Filter by track, open details, register."
        status={{ label: `${list.length} live`, tone: "green" }}
      />
      <div className="glass p-4">
        <FilterChips active={filter} base="/events" />
        <form className="mt-3 flex flex-wrap gap-2" action="/events" method="get">
          {filter !== "All" && <input type="hidden" name="filter" value={filter} />}
          <input name="q" defaultValue={searchParams.q} placeholder="Search title, venue, speaker…" className="input !w-64" />
          <button className="btn-primary !py-2">Search</button>
        </form>
      </div>

      {list.length === 0 ? (
        <div className="glass p-10 text-center text-muted">
          No events in this track yet. Try another filter — organizers publish new events regularly.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((e: any) => {
            const left = Math.max(0, e.capacity - e.registered);
            const full = left <= 0;
            const due = daysUntil(e.date);
            const [y, month, day] = (e.date || "2026-01-01").split("-");
            return (
              <GlassCard key={e.id} className="p-5" glow={!full}>
                <div className="flex gap-4">
                  {/* Date block */}
                  <div
                    className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl border text-center ${
                      full
                        ? "border-rose-400/25 bg-rose-400/10"
                        : "border-cyanx/25 bg-gradient-to-b from-electric/20 to-cyanx/10"
                    }`}
                  >
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-cyanx">{MONTHS[Number(month) - 1]}</p>
                      <p className="font-display text-2xl font-bold leading-none">{day}</p>
                      <p className="text-[9px] text-slate-500">{y}</p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip">{e.category}</span>
                      <StatusDot
                        label={full ? "Registration Full" : due < 0 ? "Ongoing soon" : left < 15 ? `${left} seats left` : `${due}d to go`}
                        tone={full ? "rose" : due < 0 ? "amber" : left < 15 ? "amber" : "green"}
                      />
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold leading-tight">{e.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{e.description}</p>
                    <dl className="mt-2 grid gap-1 text-xs text-muted">
                      <div className="flex items-center gap-1.5"><CalendarDays size={12} className="text-cyanx/70" /> {e.date} · {e.time}</div>
                      <div className="flex items-center gap-1.5"><MapPin size={12} className="text-cyanx/70" /> {e.venue}</div>
                      <div className="flex items-center gap-1.5"><User size={12} className="text-cyanx/70" /> {e.speaker || e.organizer}</div>
                    </dl>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">
                        View Details <ArrowUpRight size={12} />
                      </Link>
                      <a
                        className="btn-ghost !px-3 !py-1.5 !text-xs"
                        href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${e.date.replaceAll("-", "")}/${e.date.replaceAll("-", "")}&details=${encodeURIComponent(e.description)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Add to Calendar
                      </a>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
