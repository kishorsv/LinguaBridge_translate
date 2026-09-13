"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function DashboardPage() {
  const [d, setD] = useState<any>(null);
  const [code, setCode] = useState({ eventId: "", code: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/dashboard").then((r) => r.json()).then(setD); }, []);
  async function attend(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const r = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(code) });
    const x = await r.json();
    setMsg(r.ok ? " Attendance marked! +20 points." : " " + x.error);
    if (r.ok) setD(await fetch("/api/dashboard").then((x) => x.json()));
  }
  if (!d?.user) return <div className="glass p-10 text-center">Loading… <Link href="/login" className="text-cyanx">Login</Link></div>;
  return (
    <div className="space-y-6">
      <div className="glass p-6"><p className="chip">{d.user.role}</p><h1 className="mt-2 font-display text-2xl font-bold">Hi, {d.user.name} 👋</h1><p className="text-sm text-muted">{d.user.department} · {d.user.semester} · {d.points} points · {d.badges.length} badges</p></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass p-5 lg:col-span-2">
          <h2 className="font-bold">My registrations</h2>
          <div className="mt-3 grid gap-2">{d.registrations.map((r: any) => (<div key={r.id} className="flex items-center justify-between rounded-xl border border-white/10 p-3 text-sm"><span>{r.event?.title || r.eventId} · {r.attended ? "Attended ✅" : "Registered"}</span><Link href={`/events/${r.eventId}`} className="text-cyanx">Open</Link></div>))}{d.registrations.length === 0 && <p className="text-sm text-muted">No registrations yet. <Link href="/events" className="text-cyanx">Find events</Link></p>}</div>
          <h2 className="mt-6 font-bold">Certificates</h2>
          <div className="mt-2 grid gap-2">{d.certificates.map((c: any) => (<div key={c.id} className="rounded-xl border border-white/10 p-3 text-sm">{c.event} · <Link href={`/verify/${c.certId}`} className="text-cyanx">{c.certId}</Link></div>))}{d.certificates.length === 0 && <p className="text-sm text-muted">No certificates yet.</p>}</div>
        </section>
        <div className="grid h-fit gap-6">
          <form onSubmit={attend} className="glass p-5">
            <h2 className="font-bold">Mark attendance</h2>
            <label className="label mt-3">Event ID</label><input className="input" value={code.eventId} onChange={(e) => setCode({ ...code, eventId: e.target.value })} placeholder="evt_..." />
            <label className="label mt-3">Attendance code</label><input className="input" value={code.code} onChange={(e) => setCode({ ...code, code: e.target.value })} placeholder="From organizer" />
            <button className="btn-primary mt-3 w-full justify-center">Check in</button>
            {msg && <p className="mt-2 text-sm">{msg}</p>}
          </form>
          <section className="glass p-5"><h2 className="font-bold">Notifications</h2><div className="mt-2 grid gap-2 text-sm">{d.notifications.map((n: any) => (<div key={n.id} className="rounded-xl border border-white/10 p-2"><p className="font-semibold">{n.title}</p><p className="text-muted">{n.body}</p></div>))}{d.notifications.length === 0 && <p className="text-muted">All caught up.</p>}</div></section>
        </div>
      </div>
    </div>
  );
}
