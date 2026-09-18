"use client";
import { useEffect, useState } from "react";
import { BG_PRESETS, PRESET_KEYS, presetSwatch } from "@/lib/bg-presets";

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
  ["backgroundUrl", "Site background media URL (image or video) — blank = built-in animated background", "text"],
  ["backgroundType", "Site background media type", "select:image,video"],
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
        v.backgroundPreset = String(s.backgroundPreset || PRESET_KEYS[0]);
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
            {type === "textarea" ? (
              <textarea className="input" rows={2} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            ) : type.startsWith("select:") ? (
              <select className="input" value={f[k] || type.slice(7).split(",")[0]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
                {type.slice(7).split(",").map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input className="input" value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            )}
          </label>
        ))}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <span className="label">Built-in background mood</span>
          <p className="mb-3 text-xs text-muted">
            Choose the ambient look used across the whole site. Applies instantly when saved — no rebuild.
            Ignored while a custom media URL above is set.
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_KEYS.map((k) => {
              const active = (f.backgroundPreset || PRESET_KEYS[0]) === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setF({ ...f, backgroundPreset: k })}
                  aria-pressed={active}
                  title={BG_PRESETS[k].blurb}
                  className={`group relative h-20 w-32 overflow-hidden rounded-lg border text-left transition ${
                    active ? "border-cyanx ring-2 ring-cyanx/40" : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <span aria-hidden className="absolute inset-0" style={{ background: presetSwatch(k) }} />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    {BG_PRESETS[k].label}
                  </span>
                  {active && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-cyanx px-1.5 text-[10px] font-bold text-black">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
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