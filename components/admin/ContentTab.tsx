"use client";
import { useState } from "react";
export function ContentTab({ content, act }: { content: any; act: (u: string, i?: RequestInit) => void }) {
  const [v, setV] = useState<any>({ kind: "announcement", title: "", body: "", url: "", tag: "General" });
  const kinds = ["announcement","resource","aitool","hackathon","techtalk","workshop"];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={(e) => { e.preventDefault(); act("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }); setV({ kind: v.kind, title: "", body: "", url: "", tag: "General" }); }} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Publish content</h2>
        <label className="label mt-3">Kind</label>
        <select className="input" value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })}>{kinds.map((k) => <option key={k}>{k}</option>)}</select>
        <label className="label mt-3">Title / name</label><input className="input" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
        <label className="label mt-3">Body / description / URL</label><input className="input" value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} placeholder="body or https://…" />
        <label className="label mt-3">Extra URL (resource / tool)</label><input className="input" value={v.url} onChange={(e) => setV({ ...v, url: e.target.value })} />
        <button className="btn-primary mt-3">Publish</button>
      </form>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Live content counts</h2>
        <div className="mt-2 grid gap-1 text-sm">
          {[["Announcements", (content?.announcements || []).length],["AI tools",(content?.aitools || []).length],["Talks",(content?.techtalks || []).length],["Hackathons",(content?.hackathons || []).length],["Resources",(content?.resources || []).length],["Challenges",(content?.challenges || []).length]].map(([k, n]) => <div key={k as string} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>{k}</span><b>{n as number}</b></div>)}
        </div>
      </div>
    </div>
  );
}
