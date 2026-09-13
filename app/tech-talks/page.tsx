"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
/** PHASE 2.10 — Tech Talk Hub with pre-talk Q&A. Live DB. */
export default function TechTalksPage() {
  const [d, setD] = useState<any>({ techtalks: [] });
  const [q, setQ] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/content").then((r) => r.json()).then(setD); }, []);
  async function ask(id: string) {
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "question", talkId: id, text: q[id] }) });
    setMsg(r.ok ? " Question submitted!" : " Login to ask.");
    if (r.ok) fetch("/api/content").then((x) => x.json()).then(setD);
  }
  const up = (d.techtalks || []).filter((t: any) => t.status === "upcoming");
  const past = (d.techtalks || []).filter((t: any) => t.status !== "upcoming");
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Seniors → Juniors" title="Senior-Junior Tech Talk Hub" sub="Upcoming talks, speaker profiles, pre-event Q&A and resources. Submit questions before the talk." status={{ label: `${up.length} upcoming · ${past.length} past`, tone: "blue" }} />
      {msg && <p role="status" className="glass p-3 text-sm">{msg}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {(d.techtalks || []).map((t: any) => (
          <GlassCard key={t.id} className="p-5" glow={t.status === "upcoming"}>
            <div className="flex items-center justify-between gap-2"><p className="chip">{t.date} · {t.time}</p><StatusDot label={t.status} tone={t.status === "upcoming" ? "green" : "gray"} /></div>
            <h2 className="mt-2 font-display font-bold">{t.topic}</h2>
            <p className="text-sm text-muted">Speaker: {t.speaker} — {t.speakerBio} · {t.venue}</p>
            <div className="mt-3">
              <p className="text-xs font-bold uppercase text-muted">Ask a question</p>
              <div className="mt-1 flex gap-2"><input className="input" value={q[t.id] || ""} onChange={(e) => setQ({ ...q, [t.id]: e.target.value })} placeholder="e.g. How to get first internship?" /><button onClick={() => ask(t.id)} className="btn-primary !px-3">Ask</button></div>
              <ul className="mt-2 grid gap-1 text-xs text-muted">{(t.questions || []).map((x: any) => <li key={x.id}>“{x.text}” — {x.user}</li>)}</ul>
              {(t.resources || []).length > 0 && <p className="mt-2 text-xs text-muted">Resources: {(t.resources || []).join(" · ")}</p>}
            </div>
          </GlassCard>
        ))}
      </div>
      {(d.techtalks || []).length === 0 && <div className="glass p-10 text-center text-muted">No talks yet — organizers publish them from the admin console.</div>}
    </div>
  );
}
