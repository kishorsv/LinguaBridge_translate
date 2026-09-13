"use client";
import { useState } from "react";
const CATS = ["Technical Workshops","Coding & Problem Solving","Hackathons","Senior-Junior Tech Talks","AI & Developer Tools","LinkedIn & GitHub","Career & Placement","Gaming & E-Sports","IQ / Logical Thinking","Social Impact","Tech Talks","Community Events"];
export function EventsTab({ events, act, reload }: { events: any[]; act: (u: string, i?: RequestInit) => void; reload: () => void }) {
  const [f, setF] = useState({ title: "", category: "Technical Workshops", date: "", time: "10:00 AM", venue: "Seminar Hall", speaker: "", capacity: 100, description: "", status: "published" });
  const [editing, setEditing] = useState<any>(null);
  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); act("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }); }} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Create event (draft or publish)</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <input className="input" required placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <input className="input" type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
          <input className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
          <input className="input" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} />
          <input className="input" type="number" value={f.capacity} onChange={(e) => setF({ ...f, capacity: Number(e.target.value) })} />
          <input className="input" placeholder="Speaker" value={f.speaker} onChange={(e) => setF({ ...f, speaker: e.target.value })} />
          <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{["draft","published","completed","cancelled"].map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <textarea className="input mt-2" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <button className="btn-primary mt-3">Save event</button>
      </form>
      <div className="grid gap-2">
        {events.map((e: any) => (
          <div key={e.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 p-3 text-sm">
            <span className="chip">{e.status}</span><b className="flex-1 min-w-[180px]">{e.title} <span className="font-normal text-muted">· {e.date} {e.registered}/{e.capacity}</span></b>
            <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => setEditing(e)}>Edit</button>
            <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => act(`/api/events/${e.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: e.status === "published" ? "draft" : "published" }) })}>{e.status === "published" ? "Unpublish" : "Publish"}</button>
            <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => act(`/api/events/${e.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) })}>Cancel</button>
            <button className="btn-ghost !px-2 !py-1 !text-xs !text-rose-300" onClick={() => { if (confirm("Delete event? Super admin only.")) act(`/api/events/${e.id}`, { method: "DELETE" }); }}>Delete</button>
          </div>
        ))}
        {events.length === 0 && <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-muted">No events yet.</p>}
      </div>
      {editing && (
        <form onSubmit={(ev) => { ev.preventDefault(); act(`/api/events/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: editing.title, venue: editing.venue, date: editing.date, time: editing.time, capacity: Number(editing.capacity), description: editing.description }) }); setEditing(null); }} className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-5">
          <h2 className="font-bold">Edit: {editing.title}</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input className="input" value={editing.venue} onChange={(e) => setEditing({ ...editing, venue: e.target.value })} />
            <input className="input" type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
            <input className="input" value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} />
            <input className="input" type="number" value={editing.capacity} onChange={(e) => setEditing({ ...editing, capacity: e.target.value })} />
          </div>
          <textarea className="input mt-2" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          <div className="mt-3 flex gap-2"><button className="btn-primary">Save</button><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Close</button></div>
        </form>
      )}
    </div>
  );
}
