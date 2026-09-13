"use client";
import { useEffect, useState } from "react";
export default function EventDetail({ params }: { params: { id: string } }) {
  const [ev, setEv] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [fb, setFb] = useState({ rating: 5, message: "", topic: "" });
  useEffect(() => { fetch(`/api/events/${params.id}`).then((r) => r.json()).then((d) => setEv(d.event)); }, [params.id]);
  async function register() {
    setMsg("");
    const r = await fetch("/api/registrations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventId: params.id }) });
    const d = await r.json();
    setMsg(r.ok ? " Registered! +15 points. Check Dashboard." : " " + (d.error || "Failed"));
    if (r.ok) { const x = await fetch(`/api/events/${params.id}`).then((x) => x.json()); setEv(x.event); }
  }
  async function feedback(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "feedback", eventId: params.id, ...fb }) });
    setMsg(r.ok ? " Thanks for feedback! +5 points." : " Login required for feedback.");
  }
  if (!ev) return <div className="glass p-10 text-center text-muted">Loading event…</div>;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="glass space-y-3 p-6 lg:col-span-2">
        <p className="chip">{ev.category} · {ev.status}</p>
        <h1 className="font-display text-3xl font-bold">{ev.title}</h1>
        <p className="text-muted">{ev.description}</p>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><b>Date:</b> {ev.date} · {ev.time}</p><p><b>Venue:</b> {ev.venue}</p>
          <p><b>Speaker:</b> {ev.speaker}</p><p><b>Organizer:</b> {ev.organizer}</p>
          <p><b>Seats:</b> {ev.registered}/{ev.capacity}</p><p><b>Deadline:</b> {ev.deadline}</p>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <button onClick={register} className="btn-primary">Register now</button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); setMsg(" Link copied — share it!"); }} className="btn-ghost">Share</button>
        </div>
        {msg && <p role="status" className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">{msg}</p>}
      </div>
      <form onSubmit={feedback} className="glass h-fit p-6">
        <h2 className="font-display font-bold">Rate & suggest</h2>
        <label className="label mt-3">Rating (1-5)</label>
        <input className="input" type="number" min={1} max={5} value={fb.rating} onChange={(e) => setFb({ ...fb, rating: Number(e.target.value) })} />
        <label className="label mt-3">Feedback</label>
        <textarea className="input" rows={3} value={fb.message} onChange={(e) => setFb({ ...fb, message: e.target.value })} placeholder="What did you learn?" />
        <label className="label mt-3">Topic you want next</label>
        <input className="input" value={fb.topic} onChange={(e) => setFb({ ...fb, topic: e.target.value })} placeholder="e.g. Docker basics" />
        <button className="btn-ghost mt-4 w-full justify-center">Submit feedback</button>
      </form>
    </div>
  );
}
