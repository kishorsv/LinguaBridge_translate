export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { readDB, writeDB, nowISO, uid } from "@/lib/db";
import { currentUser } from "@/lib/auth";

/** PHASE — Hackathon teams: list, create, join, leave, submit. */
export async function GET(req: Request) {
  const db = readDB();
  const sp = new URL(req.url).searchParams;
  const hid = sp.get("hackathonId");
  const teams = hid ? db.hackathonTeams.filter((t: any) => t.hackathonId === hid) : db.hackathonTeams;
  return NextResponse.json({ teams: teams.slice().reverse() });
}

export async function POST(req: Request) {
  const me = currentUser();
  if (!me) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await req.json();
  const db = readDB();

  if (b.action === "create") {
    const h = db.hackathons.find((x: any) => x.id === b.hackathonId);
    if (!h) return NextResponse.json({ error: "Hackathon not found" }, { status: 404 });
    if (h.status === "completed") return NextResponse.json({ error: "Hackathon completed" }, { status: 400 });
    const name = String(b.teamName || "").trim().slice(0, 60);
    if (!name) return NextResponse.json({ error: "Team name required" }, { status: 400 });
    if (db.hackathonTeams.some((t: any) => t.hackathonId === h.id && t.name.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json({ error: "Team name already taken" }, { status: 409 });
    }
    const already = db.hackathonTeams.find((t: any) => t.hackathonId === h.id && t.members.includes(me.id));
    if (already) return NextResponse.json({ error: "You already have a team in this hackathon" }, { status: 409 });
    const team = { id: uid("team"), hackathonId: h.id, name, leaderId: me.id, leaderName: me.name, members: [me.id], skills: me.skills || [], project: "", github: "", demo: "", submitted: false, createdAt: nowISO() };
    db.hackathonTeams.push(team); writeDB(db);
    return NextResponse.json({ ok: true, team });
  }

  if (b.action === "join") {
    const team = db.hackathonTeams.find((t: any) => t.id === b.teamId);
    if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
    const h = db.hackathons.find((x: any) => x.id === team.hackathonId);
    if (h?.status === "completed") return NextResponse.json({ error: "Hackathon completed" }, { status: 400 });
    if (team.members.includes(me.id)) return NextResponse.json({ error: "Already a member" }, { status: 409 });
    const max = parseInt((h?.teamSize || "4").split("-").pop() || "4", 10);
    if (team.members.length >= max) return NextResponse.json({ error: "Team is full (max " + max + ")" }, { status: 409 });
    const other = db.hackathonTeams.find((t: any) => t.hackathonId === team.hackathonId && t.id !== team.id && t.members.includes(me.id));
    if (other) return NextResponse.json({ error: "Leave your current team first" }, { status: 409 });
    team.members.push(me.id); writeDB(db);
    return NextResponse.json({ ok: true, team });
  }

  if (b.action === "leave") {
    const team = db.hackathonTeams.find((t: any) => t.id === b.teamId);
    if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
    if (team.leaderId === me.id) return NextResponse.json({ error: "Leader cannot leave — delete the team or transfer leadership via admin" }, { status: 400 });
    team.members = team.members.filter((m: string) => m !== me.id); writeDB(db);
    return NextResponse.json({ ok: true });
  }

  if (b.action === "submit") {
    const team = db.hackathonTeams.find((t: any) => t.id === b.teamId);
    if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
    if (team.leaderId !== me.id) return NextResponse.json({ error: "Only the leader can submit" }, { status: 403 });
    team.project = String(b.project || team.project || "").slice(0, 120);
    team.github = String(b.github || team.github || "").slice(0, 200);
    team.demo = String(b.demo || team.demo || "").slice(0, 200);
    team.submitted = true; writeDB(db);
    return NextResponse.json({ ok: true, team });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
