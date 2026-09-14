"use client";
import { useEffect, useState } from "react";

const FIELDS: [string, string, string][] = [
  ["communityName", "Community name", "text"],
  ["tagline", "Tagline", "text"],
  ["vision", "Vision", "text"],
  ["mission", "Mission", "text"],
  ["description", "Short description", "textarea"],
  ["contactEmail", "Community email", "text"],
  ["department", "Department", "text"],
  ["facultyAdvisor", "Faculty advisor", "text"],
  ["studentLead", "Student lead", "text"],
  ["github", "GitHub link", "text"],
  ["linkedin", "LinkedIn link", "text"],
];

/** Admin site-content control — community info stays configurable across academic years. */
export default function AdminSettingsPage() {
  const [d, setD] = useState<any>(null);
  const [f, setF] = useState<Record<string, string>>({});
  const [mentorsText, setMentors] = useState("");
  const [msg, setMsg] = useState({ ok: false, text: "" });

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => r.json())
      .then((a) => {
        if (a.error) { setMsg({ ok: false, text: a.error }); return; }
        const s = a.settings || {};
        const v: Record<string, string> = {};
        for (const [k] of FIELDS) v[k] = String(s[k] || "");
        setD(a);
        setF(v);
        setMentors((s.mentors || []).map((m: any) => `${m.name} | ${m.department} | ${m.topics.join(", ")}`).join("\n"));
      })
      .catch(() => setMsg({ ok: false, text: "Something went wrong. Please try again." }));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "settings", ...f, mentorsText }),
    });
    setMsg(r.ok ? { ok: true, text: "Settings saved — changes are live across the site." } : { ok: false, text: "Admin access required." });
  }

  if (!d) return <div className="glass p-10 text-center text-muted">Loading settings…</div>;
  if (msg.ok === false && msg.text === "Admin access required.") return <div className="glass p-10 text-center">Admin access required. <a href="/login" className="text-cyanx">Login as organizer</a></div>;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Site Settings</h1>
        <p className="text-muted">Community content control — used across footer, contact and mentorship pages. Not a single hard-coded fact.</p>
      </div>
      <form onSubmit={save} className="glass grid gap-3 p-6">
        {FIELDS.map(([k, label, type]) => (
          <label key={k} className="block">
            <span className="label">{label}</span>
            {type === "textarea"
              ? <textarea className="input" rows={2} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              : <input className="input" value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
          </label>
        ))}
        <label className="block">
          <span className="label">Mentor directory — one per line: Name | Department | Topic1, Topic2</span>
          <textarea className="input font-mono" rows={4} value={mentorsText} onChange={(e) => setMentors(e.target.value)} placeholder="Aria Sharma | CSE | Python, React, Career" />
        </label>
        <button className="btn-primary w-fit">Save settings</button>
        {msg.text && <p role="status" className="text-sm text-muted">{msg.ok ? "✓ " : "⚠ "}{msg.text}</p>}
      </form>
    </div>
  );
}