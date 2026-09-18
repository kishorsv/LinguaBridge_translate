"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import Link from "next/link";

/** PHASE — Senior-Junior Mentorship. Mentors come from admin-configured Site Settings; no fake availability. */
export default function MentorshipPage() {
  const [mentors, setMentors] = useState<any[]>([]);
  const [mine, setMine] = useState<any[]>([]);
  const [f, setF] = useState({ mentorName: "", topic: "", message: "" });
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const [loading, setLoading] = useState(true);

  async function load() {
    // One call: /api/mentorship returns the public directory AND (when signed
    // in) this student's own requests. Calling /api/dashboard here too would
    // 401 for logged-out visitors and put noise in the console.
    const c = await fetch("/api/mentorship").then((r) => r.json()).catch(() => null);
    setMentors(c?.mentors || []);
    setMine(c?.mentorshipRequests || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg({ ok: false, text: "" });
    const r = await fetch("/api/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "mentorship-request", ...f }) });
    const x = await r.json();
    setMsg(r.ok ? { ok: true, text: x.message || "Request submitted." } : { ok: false, text: x.error || "Something went wrong. Please try again." });
    if (r.ok) { setF({ mentorName: "", topic: "", message: "" }); load(); }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Junior-Senior Mentorship Liaison"
        title="Mentorship Hub"
        sub="Learn from seniors who have done it — placements, projects, open source and careers. Requests are reviewed by the committee."
        status={{ label: `${mentors.length} mentors`, tone: mentors.length ? "green" : "amber" }}
      />
      {loading && <div className="glass p-10 text-center text-sm text-muted">Loading mentors…</div>}
      {!loading && mentors.length === 0 && (
        <GlassCard className="p-8 text-center">
          <p className="font-bold">Mentor directory not published yet</p>
          <p className="mt-2 text-sm text-muted">Admins add mentors under Site Settings → Mentors (name, role, expertise, contact). Until then, mentors are matched manually at tech talks and workshops.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/tech-talks" className="btn-ghost !text-xs">Meet seniors at Tech Talks</Link>
            <Link href="/career" className="btn-ghost !text-xs">Start the career checklists</Link>
          </div>
        </GlassCard>
      )}
      {mentors.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {mentors.map((m: any, i: number) => (
            <GlassCard key={m.name + i} className="p-5" glow>
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-electric to-cyanx font-bold">{(m.name || "M").slice(0, 1)}</div>
                <div>
                  <p className="font-bold">{m.name}</p>
                  <p className="text-xs text-muted">{m.role || "Mentor"}</p>
                </div>
              </div>
              {m.expertise && <p className="mt-3 text-sm text-muted">Expertise: {m.expertise}</p>}
              {m.contact && <p className="mt-1 text-xs text-muted">Contact: {m.contact}</p>}
              <button className="btn-primary mt-3 !px-3 !py-1.5 !text-xs" onClick={() => { setF({ ...f, mentorName: m.name }); document.getElementById("request-form")?.scrollIntoView({ behavior: "smooth" }); }}>Request mentorship</button>
            </GlassCard>
          ))}
        </div>
      )}
      <GlassCard className="p-6" glow>
        <form id="request-form" onSubmit={submit} className="grid gap-3">
          <h2 className="font-display text-lg font-bold">Request mentorship</h2>
          <p className="text-xs text-muted">Tell the committee what you need. Reviewed within a week — matched with a senior manually.</p>
          <label className="label" htmlFor="mname">Preferred mentor (optional)</label>
          <input id="mname" className="input" placeholder="e.g. senior's name" value={f.mentorName} onChange={(e) => setF({ ...f, mentorName: e.target.value })} />
          <label className="label" htmlFor="mtopic">Topic *</label>
          <input id="mtopic" className="input" required placeholder="e.g. first internship, DSA plan, open-source PR" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} />
          <label className="label" htmlFor="mmsg">Details</label>
          <textarea id="mmsg" className="input" rows={3} placeholder="Your current level and what you want to achieve." value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <button className="btn-primary w-fit">Submit request</button>
          {msg.text && <p role="status" className={msg.ok ? "rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm" : "rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm"}>{msg.text}</p>}
        </form>
      </GlassCard>
      {mine.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold">My mentorship requests ({mine.length})</h2>
          <div className="grid gap-2">
            {mine.map((r: any) => (
              <div key={r.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 p-3 text-sm">
                <span className="chip">{r.status}</span>
                <b className="min-w-[140px]">{r.topic}</b>
                <span className="text-muted">{r.mentorName ? `prefers ${r.mentorName}` : "any mentor"} · {String(r.createdAt).slice(0, 10)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      {!loading && mine.length === 0 && mentors.length > 0 && (
        <p className="text-center text-xs text-muted">Login to track your mentorship requests.</p>
      )}
    </div>
  );
}