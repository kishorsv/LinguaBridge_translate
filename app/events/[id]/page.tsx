"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  Users,
  Share2,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import StatusDot from "@/components/premium/StatusDot";

function daysUntil(date: string) {
  const d = new Date(`${date}T23:59:59`);
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

export default function EventDetail({ params }: { params: { id: string } }) {
  const [ev, setEv] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [fb, setFb] = useState({ rating: 5, message: "", topic: "" });

  useEffect(() => {
    fetch(`/api/events/${params.id}`).then((r) => r.json()).then((d) => setEv(d.event));
  }, [params.id]);

  async function register() {
    setMsg("");
    const r = await fetch("/api/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId: params.id }),
    });
    const d = await r.json();
    setMsg(r.ok ? " Registered! +15 points. Check Dashboard." : " " + (d.error || "Failed"));
    if (r.ok) {
      const x = await fetch(`/api/events/${params.id}`).then((x) => x.json());
      setEv(x.event);
    }
  }

  async function feedback(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "feedback", eventId: params.id, ...fb }),
    });
    setMsg(r.ok ? " Thanks for feedback! +5 points." : " Login required for feedback.");
  }

  if (!ev) return <div className="glass p-10 text-center text-muted">Loading event…</div>;

  const full = ev.registered >= ev.capacity;
  const left = Math.max(0, ev.capacity - ev.registered);
  const due = daysUntil(ev.date);

  return (
    <div className="space-y-6">
      <Link href="/events" className="flex w-fit items-center gap-1 text-xs text-muted hover:text-cyanx">
        <ArrowLeft size={13} /> All events
      </Link>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1530]/95 to-[#070b18]/95 p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-electric/25 blur-[90px]"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{ev.category}</span>
            <StatusDot
              label={full ? "Registration Full" : due < 0 ? "Ongoing" : `${due}d · ${left} seats`}
              tone={full ? "rose" : due < 0 ? "amber" : "green"}
            />
            <span className="chip">{ev.status}</span>
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">
            {ev.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">{ev.description}</p>

          <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            <p className="flex items-center gap-2 text-slate-300"><CalendarDays size={14} className="text-cyanx" /> <b>{ev.date}</b> · {ev.time}</p>
            <p className="flex items-center gap-2 text-slate-300"><MapPin size={14} className="text-cyanx" /> {ev.venue}</p>
            <p className="flex items-center gap-2 text-slate-300"><User size={14} className="text-cyanx" /> Speaker: {ev.speaker}</p>
            <p className="flex items-center gap-2 text-slate-300"><Users size={14} className="text-cyanx" /> {ev.registered}/{ev.capacity} seats · Organizer: {ev.organizer}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button onClick={register} className="btn-primary !px-6 !py-2.5" disabled={full}>
              {full ? "Registration Full" : "Register Now"}
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setMsg(" Link copied — share it!");
              }}
              className="btn-ghost !px-5 !py-2.5"
            >
              <Share2 size={15} /> Share
            </button>
            <a
              className="btn-ghost !px-5 !py-2.5"
              href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title)}&dates=${ev.date.replaceAll("-", "")}/${ev.date.replaceAll("-", "")}&details=${encodeURIComponent(ev.description)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Clock size={15} /> Add to Calendar
            </a>
          </div>
          {msg && (
            <p role="status" className="mt-3 w-fit rounded-xl border border-cyanx/25 bg-cyanx/10 px-3 py-2 text-sm">
              {msg}
            </p>
          )}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Event details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="font-display text-lg font-bold">About this event</h2>
            {ev.eligibility && <p className="mt-2 text-sm text-muted"><b className="text-slate-300">Eligibility:</b> {ev.eligibility}</p>}
            {ev.prerequisites && <p className="mt-1 text-sm text-muted"><b className="text-slate-300">Prerequisites:</b> {ev.prerequisites}</p>}
            {ev.deadline && <p className="mt-1 text-sm text-muted"><b className="text-slate-300">Registration deadline:</b> {ev.deadline}</p>}
            {ev.agenda && <p className="mt-4 text-sm text-slate-300">{ev.agenda}</p>}
            {Array.isArray(ev.rules) && ev.rules.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold">Rules</p>
                <ul className="mt-2 grid gap-1.5 text-sm text-muted">
                  {ev.rules.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-cyanx" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(ev.resources) && ev.resources.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold">Resources</p>
                <ul className="mt-1 text-sm">
                  {ev.resources.map((r: string, i: number) => (
                    <li key={i}>
                      <a className="text-cyanx underline-offset-2 hover:underline" href={r} target="_blank" rel="noreferrer">
                        {r}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!ev.eligibility &&
              !ev.prerequisites &&
              !ev.deadline &&
              !ev.agenda &&
              !(Array.isArray(ev.rules) && ev.rules.length > 0) &&
              !(Array.isArray(ev.resources) && ev.resources.length > 0) && (
                <p className="mt-2 text-sm text-muted">
                  Details will be updated by the organizer closer to the event.
                </p>
              )}
          </div>
        </div>

        {/* Feedback */}
        <form onSubmit={feedback} className="glass h-fit p-6">
          <h2 className="font-display text-lg font-bold">Rate & suggest</h2>
          <label className="label mt-3">Rating (1-5)</label>
          <input
            className="input"
            type="number"
            min={1}
            max={5}
            value={fb.rating}
            onChange={(e) => setFb({ ...fb, rating: Number(e.target.value) })}
          />
          <label className="label mt-3">Feedback</label>
          <textarea
            className="input"
            rows={3}
            value={fb.message}
            onChange={(e) => setFb({ ...fb, message: e.target.value })}
            placeholder="What did you learn?"
          />
          <label className="label mt-3">Topic you want next</label>
          <input
            className="input"
            value={fb.topic}
            onChange={(e) => setFb({ ...fb, topic: e.target.value })}
            placeholder="e.g. Docker basics"
          />
          <button className="btn-ghost mt-4 w-full justify-center">Submit feedback</button>
        </form>
      </div>
    </div>
  );
}
