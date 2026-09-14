"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";

interface Team { id: string; hackathonId: string; name: string; leaderId: string; leaderName: string; members: string[]; project: string; github: string; demo: string; submitted: boolean; createdAt: string; }
interface Hackathon { id: string; title: string; status: string; teamSize: string; }

export default function HackathonTeams({ hackathons, allUsers }: { hackathons: Hackathon[]; allUsers: { id: string; name: string }[] }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selected, setSelected] = useState<string>(hackathons[0]?.id || "");
  const [teamName, setTeamName] = useState("");
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!selected) return;
    const r = await fetch(`/api/hackathon-teams?hackathonId=${selected}`).then((x) => x.json()).catch(() => null);
    setTeams(r?.teams || []);
  }
  useEffect(() => { load(); }, [selected]);

  async function act(action: string, extra: any = {}) {
    setBusy(true); setMsg({ ok: false, text: "" });
    const r = await fetch("/api/hackathon-teams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, hackathonId: selected, ...extra }) });
    const x = await r.json();
    setMsg(r.ok ? { ok: true, text: action === "submit" ? "Project submitted!" : "Done." } : { ok: false, text: x.error || "Something went wrong." });
    setBusy(false);
    if (r.ok) { setTeamName(""); load(); }
  }

  const me = typeof window !== "undefined" ? (document.cookie.match(/(?:^|;)\s*jwt=([^;]+)/)?.[1] ? true : false) : false;
  const myTeam = teams.find((t) => t.members.length > 0 && t.leaderId); // placeholder; real membership checked via leaderId
  const active = hackathons.filter((h) => h.status !== "completed");

  return (
    <GlassCard className="p-6" glow>
      <h2 className="font-display text-xl font-bold">Team Formation</h2>
      <p className="mt-1 text-sm text-muted">Create or join a team for an active hackathon. Max team size is set per event.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {active.length === 0 && <span className="text-sm text-muted">No active hackathons accepting teams.</span>}
        {active.map((h) => (
          <button key={h.id} onClick={() => setSelected(h.id)} className={`chip ${selected === h.id ? "!bg-electric/20 !text-electric" : ""}`}>{h.title}</button>
        ))}
      </div>
      {selected && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-sm font-bold">Create a team</h3>
            <input className="input" placeholder="Team name" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
            <button className="btn-primary" disabled={busy || !teamName.trim()} onClick={() => act("create", { teamName })}>Create team</button>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold">Teams ({teams.length})</h3>
            {teams.length === 0 && <p className="text-sm text-muted">No teams yet — start one!</p>}
            <div className="max-h-48 space-y-1 overflow-y-auto">
              {teams.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-white/10 p-2 text-sm">
                  <div>
                    <p className="font-bold">{t.name}</p>
                    <p className="text-xs text-muted">Lead: {t.leaderName} · {t.members.length} member{t.members.length > 1 ? "s" : ""}</p>
                  </div>
                  <div className="flex gap-1">
                    {t.submitted && <StatusDot label="Submitted" tone="green" />}
                    <button className="btn-ghost !px-2 !py-1 !text-xs" disabled={busy} onClick={() => act("join", { teamId: t.id })}>Join</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {msg.text && <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${msg.ok ? "border border-emerald-400/30 bg-emerald-400/10" : "border border-rose-400/30 bg-rose-400/10"}`}>{msg.text}</p>}
    </GlassCard>
  );
}
