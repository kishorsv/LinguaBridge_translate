import Link from "next/link";
import { CalendarDays } from "lucide-react";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import type { HomeCtx } from "@/lib/home-ctx";
import Reveal from "@/components/premium/Reveal";

export default function EventsSection({ ctx }: { ctx: HomeCtx }) {
  const { db } = ctx;
  const events = db.events
    .filter((e: any) => e.status === "published" || e.status === "upcoming")
    .sort((a: any, b: any) => +new Date(a.date) - +new Date(b.date))
    .slice(0, 4);

  return (
    <Reveal>
      <section className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading eyebrow="Events" title="Upcoming events" />
          <Link href="/events" className="text-sm text-cyanx">View all →</Link>
        </div>
        {events.length === 0 ? (
          <GlassCard className="p-6">
            <p className="text-sm text-muted">No upcoming events yet. Organizers publish from the admin console.</p>
          </GlassCard>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {events.map((e: any) => (
              <GlassCard key={e.id} className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-cyanx">{e.category}</p>
                <h3 className="mt-1 font-display text-lg font-bold">{e.title}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted"><CalendarDays size={12} /> {e.date} · {e.time} · {e.venue}</p>
                <p className="mt-2 text-xs text-muted line-clamp-2">{e.description}</p>
                <div className="mt-3 flex gap-2">
                  <Link href={`/events/${e.id}`} className="btn-ghost !px-3 !py-1.5 !text-xs">Details</Link>
                  <Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">Register</Link>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </Reveal>
  );
}
