"use client";
import { useCallback, useEffect, useState } from "react";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";

interface Team { id: string; hackathonId: string; name: string; leaderId: string; leaderName: string; members: string[]; project: string; github: string; demo: string; submitted: boolean; createdAt: string; }
interface Hackathon { id: string; title: string; status: string; teamSize: string; }

export default function HackathonTeams({ hackathons, allUsers }: { hackathons: Hackathon[]; allUsers: { id: string; name: string }[] }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selected, setSelected] = useState<string>(hackathons[0]?.id || "");
  const [teamName, setTeamName] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>({ ok: false, text: "" });
  const [busy, setBusy] = useState(false);
  const [me, setMe] = useState<any>(null);
  const [project, setProject] = useState({ project: "", github: "", demo: "" });

  const load = useCallback(async () => {
    if (!selected) return;
    const r = await fetch(`/api/hackathon-teams?hackathonId=${selected}`).then((x) => x.json()).catch(() => null);
    setTeams(r?.teams || []);
    setMsg({ ok: false, text: "" });
  }, [selected]);

  useEffect(() => {
    // Real session check — the app cookie is `ts_session` (set by lib/auth).
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user || null)).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  async function act(action: string, extra: any = {}) {
    setBusy(true); setMsg({ ok: false, text: "" });
    const r = await fetch("/api/hackathon-teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, hackathonId: selected, ...extra }),
    });
    const x = await r.json();
    setMsg(r.ok ? { ok: true, text: action === "submit" ? "Project submitted!" : "Done." } : { ok: false, text: (x.error as string) || "Something went wrong." });
    setBusy(false);
    if (r.ok) {
      setTeamName("");
      setProject({ project: "", github: "", demo: "" });
      load();
    }
  }

  const myTeam = teams.find((t) => t.members.includes(me?.id));
  const isLeader = !!myTeam && !!me && myTeam.leaderId === me.id;
  const active = hackathons.filter((h) => h.status !== "completed");

  return (
    <GlassCard className="p-6" glow>
      <h2 className="font-display text-xl font-bold">Team Formation</h2>
      <p className="mt-1 text-sm text-muted">Create or join a team for an active hackathon. Max team size is set per event.</p>

      {/* Hackathon switcher */}
      <div className="mt-3 flex flex-wrap gap-2">
        {active.length === 0 && <span className="text-sm text-muted">No active hackathons accepting teams.</span>}
        {active.map((h) => (
          <button key={h.id} onClick={() => setSelected(h.id)} className={`chip ${selected === h.id ? "!bg-electric/20 !text-white" : ""}`}>{h.title}</button>
        ))}
      </div>

      {selected && (
        <div className="mt-4 space-y-4">
          {/* My team */}
          {myTeam ? (
            <div className="rounded-xl border border-cyanx/25 bg-cyanx/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-display font-bold">
                    {myTeam.name}
                    {isLeader && <StatusDot label="You lead" tone="amber" />}
                    {myTeam.submitted && <StatusDot label="Submitted" tone="green" />}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Lead: {myTeam.leaderName} · {myTeam.members.length} members
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isLeader && (
                    <button className="btn-primary !px-3 !py-1.5 !text-xs" disabled={busy} onClick={() => act("submit", { teamId: myTeam.id, ...project })}>Submit project</button>
                  )}
                  {!isLeader && (
                    <button className="btn-ghost !px-3 !py-1.5 !text-xs" disabled={busy} onClick={() => act("leave", { teamId: myTeam.id })}>Leave team</button>
                  )}
                </div>
              </div>
              {isLeader && (
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <input className="input" placeholder="Project name" value={project.project} onChange={(e) => setProject({ ...project, project: e.target.value })} />
                  <input className="input" placeholder="GitHub URL" value={project.github} onChange={(e) => setProject({ ...project, github: e.target.value })} />
                  <input className="input" placeholder="Demo URL" value={project.demo} onChange={(e) => setProject({ ...project, demo: e.target.value })} />
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Create team */}
              <div className="flex flex-wrap items-end gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="min-w-[200px] flex-1">
                  <label className="label">Create a team</label>
                  <input className="input" placeholder="Team name" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
                </div>
                <button className="btn-primary" disabled={busy || !teamName.trim()} onClick={() => act("create", { teamName })}>Create team</button>
              </div>
            </>
          )}
          {/* All teams */}
          <div>
            <h3 className="text-sm font-bold">Teams ({teams.length})</h3>
            {teams.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No teams yet — start one!</p>
            ) : (
              <div className="mt-2 grid max-h-56 gap-1.5 overflow-y-auto pr-1">
                {teams.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.02] p-2.5 text-sm">
                    <div>
                      <p className="font-bold">{t.name} {t.members.includes(me?.id) && <span className="text-xs text-cyanx">(my team)</span>}</p>
                      <p className="text-xs text-muted">Lead: {t.leaderName} · {t.members.length} member{t.members.length > 1 ? "s" : ""}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {t.submitted && <StatusDot label="Submitted" tone="green" />}
                      {!myTeam && !t.members.includes(me?.id) && (
                        <button className="btn-ghost !px-2 !py-1 !text-xs" disabled={busy} onClick={() => act("join", { teamId: t.id })}>Join</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {msg.text && (
        <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${msg.ok ? "border border-emerald-400/30 bg-emerald-400/10" : "border border-rose-400/30 bg-rose-400/10"}`}>
          {msg.text}
        </p>
      )}
    </GlassCard>
  );
}