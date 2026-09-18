"use client";
import { useEffect, useState } from "react";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { EventsTab } from "@/components/admin/EventsTab";
import { ApprovalsTab } from "@/components/admin/ApprovalsTab";
import { ContentTab } from "@/components/admin/ContentTab";
import { FeedbackTab } from "@/components/admin/FeedbackTab";
import { BadgesTab } from "@/components/admin/BadgesTab";
import { SecurityTab } from "@/components/admin/SecurityTab";
const TABS = ["Overview","Events","Approvals","Content","Badges","Feedback","Security"] as const;
type Tab = typeof TABS[number];
export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [d, setD] = useState<any>(null);
  const [content, setContent] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  async function load() {
    const a = await fetch("/api/admin").then((r) => r.json());
    if (a.error) { setErr(a.error); return; }
    setD(a);
    setContent(await fetch("/api/content").then((r) => r.json()));
    setEvents((await fetch("/api/events").then((r) => r.json())).events || []);
  }
  useEffect(() => { load(); }, []);
  async function act(url: string, init?: RequestInit) {
    const r = await fetch(url, init);
    const x = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Done." : "Error: " + (x.error || r.status));
    load();
  }
  if (err) return <div className="glass mx-auto max-w-xl p-10 text-center">Admin access required. <a href="/login" className="text-cyanx">Login as organizer</a></div>;
  if (!d) return <div className="glass p-10 text-center text-muted">Loading admin console…</div>;

  const totals = d.totals;
  const pending = (content?.projects || []).filter((p: any) => p.status === "pending");
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <p className="chip">Admin Command Center · Live Database</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Operations Overview</h1>
        <p className="mt-1 text-sm text-muted">Create → edit → publish / unpublish / cancel → delete. Approvals: pending → review → approved / rejected → published.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={tab === t ? "btn-primary !py-2" : "btn-ghost !py-2"}>{t}{t === "Approvals" && pending.length > 0 ? ` (${pending.length})` : ""}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          <span className="text-xs text-muted">Export:</span>
          {(['registrations', 'attendance', 'students', 'leaderboard'] as const).map((t) => (
            <a key={t} href={`/api/admin/export?type=${t}`} className="btn-ghost !py-1 text-xs">{t}.csv</a>
          ))}
        </div>
        {msg && <p role="status" className="mt-3 rounded-xl border border-white/10 bg-white/5 p-2 text-sm">{msg}</p>}
      </div>
      {tab === "Overview" && <OverviewTab totals={totals} byMonth={d.byMonth} byCat={d.byCat} />}
      {tab === "Events" && <EventsTab events={events} act={act} reload={load} />}
      {tab === "Approvals" && <ApprovalsTab content={content} act={act} />}
      {tab === "Content" && <ContentTab content={content} act={act} />}
      {tab === "Badges" && <BadgesTab badges={content?.badges || []} users={d.users || []} act={act} />}
      {tab === "Feedback" && <FeedbackTab feedback={d.feedback} announcements={content?.announcements || []} act={act} />}
      {tab === "Security" && <SecurityTab />}
    </div>
  );
}
