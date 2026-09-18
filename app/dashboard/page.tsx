"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Award,
  Medal,
  Zap,
  Bell,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  Ticket,
} from "lucide-react";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import StatusDot from "@/components/premium/StatusDot";
import GlassCard from "@/components/premium/GlassCard";

export default function DashboardPage() {
  const [d, setD] = useState<any>(null);
  const [code, setCode] = useState({ eventId: "", code: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setD);
  }, []);

  async function attend(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const r = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(code),
    });
    const x = await r.json();
    setMsg(r.ok ? " Attendance marked! +20 points." : " " + x.error);
    if (r.ok) setD(await fetch("/api/dashboard").then((x) => x.json()));
  }

  async function markRead(id: string) {
    await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "notification-read", id }),
    });
    setD(await fetch("/api/dashboard").then((x) => x.json()));
  }

  if (!d?.user)
    return (
      <div className="glass p-10 text-center">
        Loading… <Link href="/login" className="text-cyanx">Login</Link>
      </div>
    );

  const unread = (d.notifications || []).filter((n: any) => !n.read).length;
  const attended = (d.registrations || []).filter((r: any) => r.attended).length;

  const stats = [
    { label: "Events Joined", value: (d.registrations || []).length, icon: <Ticket size={15} /> },
    { label: "Attended", value: attended, icon: <CheckCircle2 size={15} /> },
    { label: "Certificates", value: (d.certificates || []).length, icon: <Award size={15} /> },
    { label: "Badges", value: (d.badges || []).length, icon: <Medal size={15} /> },
    { label: "Community Points", value: d.points || 0, icon: <Zap size={15} />, accent: true },
  ];

  return (
    <div className="space-y-6">
      {/* App header */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1530]/90 to-[#070b18]/90 p-6 backdrop-blur-xl sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-electric/20 blur-[90px]"
        />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-electric to-cyanx font-display text-2xl font-bold text-white shadow-glow">
            {d.user.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="chip">{d.user.role.replace("_", " ")}</span>
              <span>{d.user.department} · {d.user.semester}</span>
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Welcome, {d.user.name} <Sparkles size={18} className="inline text-cyanx" />
            </h1>
          </div>
          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <Link href="/events" className="btn-primary !py-2 !text-xs">
              Register for events
            </Link>
            <Link href="/register" className="btn-ghost !py-2 !text-xs">
              Invite friends
            </Link>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-2xl border p-3.5 backdrop-blur-sm ${
                (s as any).accent
                  ? "border-cyanx/30 bg-cyanx/10"
                  : "border-white/10 bg-white/[0.04]"
              }`}
            >
              <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-slate-400">
                {s.icon} {s.label}
              </span>
              <p className="mt-1 font-display text-2xl font-bold">
                <AnimatedNumber value={s.value} />
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main: registrations + certificates */}
        <section className="space-y-6 lg:col-span-2">
          <GlassCard className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <CalendarDays size={17} className="text-cyanx" /> My Events
              </h2>
              <Link href="/events" className="flex items-center gap-1 text-xs text-cyanx">
                Browse all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="mt-3 grid gap-2">
              {d.registrations.map((r: any) => {
                const ev = r.event;
                const full = ev && ev.registered >= ev.capacity;
                return (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold">{ev?.title || r.eventId}</p>
                      <p className="text-xs text-muted">
                        {ev ? `${ev.date} · ${ev.time} · ${ev.venue}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusDot
                        label={r.attended ? "Attended" : full ? "Full" : "Registered"}
                        tone={r.attended ? "green" : full ? "amber" : "blue"}
                      />
                      <Link
                        href={`/events/${r.eventId}`}
                        className="btn-ghost !px-2.5 !py-1 !text-[11px]"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                );
              })}
              {d.registrations.length === 0 && (
                <p className="text-sm text-muted">
                  No registrations yet.{" "}
                  <Link href="/events" className="text-cyanx">Find events →</Link>
                </p>
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Award size={17} className="text-cyanx" /> Certificates
            </h2>
            <div className="mt-3 grid gap-2">
              {d.certificates.map((c: any) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{c.event}</p>
                    <p className="text-xs text-muted">{c.date}</p>
                  </div>
                  <Link
                    href={`/verify/${c.certId}`}
                    className="flex items-center gap-1 text-xs text-cyanx"
                  >
                    {c.certId} <ArrowUpRight size={12} />
                  </Link>
                </div>
              ))}
              {d.certificates.length === 0 && (
                <p className="text-sm text-muted">No certificates yet. Attend events to earn them.</p>
              )}
            </div>
          </GlassCard>
        </section>

        {/* Side: check-in + notifications */}
        <div className="grid h-fit gap-6">
          <form onSubmit={attend} className="glass p-5">
            <h2 className="flex items-center gap-2 font-display font-bold">
              <CheckCircle2 size={16} className="text-cyanx" /> Event check-in
            </h2>
            <label className="label mt-3">Event ID</label>
            <input
              className="input"
              value={code.eventId}
              onChange={(e) => setCode({ ...code, eventId: e.target.value })}
              placeholder="evt_..."
            />
            <label className="label mt-3">Attendance code</label>
            <input
              className="input"
              value={code.code}
              onChange={(e) => setCode({ ...code, code: e.target.value })}
              placeholder="From organizer"
            />
            <button className="btn-primary mt-3 w-full justify-center">Check in · +20 pts</button>
            {msg && <p role="status" className="mt-2 text-sm">{msg}</p>}
          </form>

          <section className="glass p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display font-bold">
                <Bell size={16} className="text-cyanx" /> Notifications
              </h2>
              {unread > 0 && <StatusDot label={`${unread} new`} tone="blue" />}
            </div>
            <div className="mt-3 grid gap-2">
              {d.notifications.map((n: any) => (
                <button
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`text-left rounded-xl border p-2.5 text-sm transition ${
                    n.read
                      ? "border-white/5 bg-white/[0.02] opacity-60"
                      : "border-cyanx/25 bg-white/[0.05]"
                  }`}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyanx" />}
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{n.body}</p>
                </button>
              ))}
              {d.notifications.length === 0 && (
                <p className="text-sm text-muted">All caught up.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}