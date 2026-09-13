"use client";
import { useEffect, useMemo, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
const LISTS: Record<string, string[]> = {
  linkedin: ["Professional headshot + banner", "Headline with skills + goal", "About section with projects", "10+ posts about learning", "Connect with 50+ peers/seniors"],
  github: ["Profile README with stats", "Pinned 4 best repos", "Clean repo descriptions + topics", "Contribution streak 2 weeks", "One open-source PR"],
  readme: ["Project title + one-line pitch", "Features + screenshots/GIF", "Tech stack badges", "Setup / run instructions", "Live demo + contact links"],
  portfolio: ["Deployed live demo link", "Case-study writeup", "Screenshots / video", "Tech stack + learnings", "Contact + resume link"],
  resume: ["One-page PDF under 1MB", "3 projects with impact numbers", "Skills grouped by stack", "Internship / community roles", "GitHub + LinkedIn + portfolio links"],
};
export default function CareerPage() {
  const [sel, setSel] = useState("linkedin");
  const [items, setItems] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/dashboard").then((r) => r.json()).then((d) => { const c = (d.checklists || []).find((x: any) => x.checklist === sel); if (c) setItems(c.items); else setItems({}); }).catch(() => {}); }, [sel]);
  async function save() {
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "checklist", checklist: sel, items }) });
    setMsg(r.ok ? " Progress saved." : " Login to save progress.");
  }
  const done = useMemo(() => LISTS[sel].filter((t) => items[t]).length, [sel, items]);
  const pct = Math.round((done / LISTS[sel].length) * 100);
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Professional development" title="LinkedIn + GitHub Hub" sub="LinkedIn, GitHub, README, portfolio and resume checklists. Progress saves to your account." status={{ label: `${done}/${LISTS[sel].length} done`, tone: "blue" }} />
      <div className="flex flex-wrap gap-2">{Object.keys(LISTS).map((k) => <button key={k} onClick={() => setSel(k)} className={k === sel ? "btn-primary !py-2" : "btn-ghost !py-2"}>{k}</button>)}</div>
      <GlassCard className="grid gap-2 p-6" glow>
        <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-electric to-cyanx transition-all" style={{ width: `${pct}%` }} /></div>
        <p className="text-xs text-muted">{pct}% complete — {done} of {LISTS[sel].length} steps.</p>
        {LISTS[sel].map((t) => (
          <label key={t} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
            <input type="checkbox" checked={!!items[t]} onChange={(e) => setItems({ ...items, [t]: e.target.checked })} className="h-4 w-4 accent-cyan-400" /> {t}
          </label>
        ))}
        <button onClick={save} className="btn-primary mt-2 w-fit">Save progress</button>
        {msg && <p className="text-sm text-muted">{msg}</p>}
      </GlassCard>
    </div>
  );
}
