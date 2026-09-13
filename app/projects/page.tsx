"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
/** PHASE 2.9 — Project gallery with Submit -> Review -> Approve -> Publish. */
export default function ProjectsPage() {
  const [d, setD] = useState<any>({ projects: [] });
  const [cat, setCat] = useState("All");
  const [f, setF] = useState({ name: "", description: "", category: "Web", technologies: "", github: "", demo: "" });
  const [msg, setMsg] = useState("");
  async function load() { setD(await fetch("/api/content").then((r) => r.json())); }
  useEffect(() => { load(); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "project", ...f }) });
    const x = await r.json();
    setMsg(r.ok ? " Submitted! Track: Pending → Review → Approved → Published." : " " + x.error);
    if (r.ok) { setF({ name: "", description: "", category: "Web", technologies: "", github: "", demo: "" }); load(); }
  }
  const cats = ["All", "AI", "Web", "Mobile", "Cybersecurity", "Automation", "Social Impact", "College Solutions"];
  const list = d.projects || [];
  const shown = cat === "All" ? list : list.filter((p: any) => p.category === cat);
  const pendingCount = (d.pendingProjects || []).length;
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Gallery · Submit → Review → Publish" title="Project Showcase" sub="Beautiful approved builds with team, stack, GitHub and live demos. Submissions go through admin review before publishing." status={{ label: `${list.length} published${pendingCount ? ` · ${pendingCount} in review` : ""}`, tone: "violet" }} />
      <div className="glass flex flex-wrap gap-2 p-4">{cats.map((c) => (<button key={c} onClick={() => setCat(c)} className={c === cat ? "rounded-full border border-electric/60 bg-gradient-to-r from-electric to-cyanx px-3 py-1.5 text-xs font-semibold text-white" : "rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"}>{c}</button>))}</div>
      <div className="grid gap-6 lg:grid-cols-3">
      <section className="space-y-4 lg:col-span-2">
        {shown.length === 0 && <div className="glass p-8 text-center text-sm text-muted">{cat === "All" ? "No approved projects yet — submit the first one!" : `No published projects in ${cat} yet.`}</div>}
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((p: any) => (
            <GlassCard key={p.id} className="p-5" glow>
              <p className="chip">{p.category}</p>
              <h2 className="mt-2 font-bold">{p.name}</h2>
              <p className="text-sm text-muted">{p.description}</p>
              <p className="mt-1 text-xs text-muted">Team: {p.team.join(", ")} · Stack: {p.technologies.join(", ")}</p>
              <div className="mt-2 flex gap-2 text-xs">{p.github && <a className="text-cyanx" href={p.github} target="_blank" rel="noreferrer">GitHub →</a>}{p.demo && <a className="text-cyanx" href={p.demo} target="_blank" rel="noreferrer">Live demo →</a>}</div>
            </GlassCard>
          ))}
        </div>
      </section>
      <form onSubmit={submit} className="glass h-fit p-6">
        <h2 className="font-display font-bold">Submit project</h2>
        <p className="text-xs text-muted">Goes to admin approval before publishing.</p>
        <label className="label mt-3">Name</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <label className="label mt-3">Description</label><textarea className="input" rows={3} required value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <label className="label mt-3">Category</label>
        <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{["AI", "Web", "Mobile", "Cybersecurity", "Automation", "Social Impact", "College Solutions"].map((c) => <option key={c}>{c}</option>)}</select>
        <label className="label mt-3">Technologies (comma separated)</label><input className="input" value={f.technologies} onChange={(e) => setF({ ...f, technologies: e.target.value })} />
        <label className="label mt-3">GitHub</label><input className="input" value={f.github} onChange={(e) => setF({ ...f, github: e.target.value })} />
        <label className="label mt-3">Live demo</label><input className="input" value={f.demo} onChange={(e) => setF({ ...f, demo: e.target.value })} />
        <button className="btn-primary mt-4 w-full justify-center">Submit for review</button>
        {msg && <p className="mt-2 text-sm">{msg}</p>}
      </form>
      </div>
    </div>
  );
}
