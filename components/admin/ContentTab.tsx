"use client";
import { useState } from "react";
export function ContentTab({ content, act }: { content: any; act: (u: string, i?: RequestInit) => void }) {
  const [v, setV] = useState<any>({ kind: "announcement", title: "", body: "", url: "", tag: "General" });
  const [badge, setBadge] = useState({ name: "", icon: "🏅", userId: "", awardedFor: "" });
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
      <div className="space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); act("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create_badge", ...badge }) }); setBadge({ name: "", icon: "🏅", userId: "", awardedFor: "" }); }} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-bold">Award badge</h2>
          <label className="label mt-3">Badge name</label><input className="input" value={badge.name} onChange={(e) => setBadge({ ...badge, name: e.target.value })} placeholder="Problem Solver" />
          <label className="label mt-3">Icon</label><input className="input" value={badge.icon} onChange={(e) => setBadge({ ...badge, icon: e.target.value })} placeholder="🏅" />
          <label className="label mt-3">Student</label>
          <select className="input" value={badge.userId} onChange={(e) => setBadge({ ...badge, userId: e.target.value })}><option value="">Select student</option>{(content?.users || []).filter((u: any) => u.role === "STUDENT").map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <label className="label mt-3">Awarded for</label><input className="input" value={badge.awardedFor} onChange={(e) => setBadge({ ...badge, awardedFor: e.target.value })} placeholder="Custom achievement" />
          <button className="btn-primary mt-3">Award badge</button>
        </form>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-bold">Recent badges</h2>
          <div className="mt-2 grid gap-1 text-sm">
            {(content?.badges || []).slice(-10).reverse().map((b: any) => {
              const u = (content?.users || []).find((x: any) => x.id === b.userId);
              return (<div key={b.id} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>{b.icon} {b.name} <span className="text-muted">&middot; {u?.name || "Unknown"}</span></span><button onClick={() => act("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete_badge", id: b.id }) })} className="text-red-400 hover:text-red-300">✕</button></div>);
            })}
            {(!content?.badges || content.badges.length === 0) && <div className="text-muted">No badges awarded yet.</div>}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Live content counts</h2>
        <div className="mt-2 grid gap-1 text-sm">
          {[["Announcements", (content?.announcements || []).length],["AI tools",(content?.aitools || []).length],["Talks",(content?.techtalks || []).length],["Hackathons",(content?.hackathons || []).length],["Resources",(content?.resources || []).length],["Challenges",(content?.challenges || []).length]].map(([k, n]) => <div key={k as string} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>{k}</span><b>{n as number}</b></div>)}
        </div>
      </div>
    </div>
    </div>
  );
}