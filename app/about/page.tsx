import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
const TEAM = [
  ["Chief Patron", "Institutional leadership — vision & approval", "Governance"],
  ["Faculty Advisor", "Mentorship, quality & institutional liaison", "Mentor"],
  ["Student Lead / President", "Roadmap, wings & community rhythm", "Leadership"],
  ["Technical & Curriculum Wing", "Workshops, coding arena, AI tools", "Wing 1"],
  ["Hackathon & Logistics Wing", "Sprints, venues, mentors, judging", "Wing 2"],
  ["Outreach, Media & Social Wing", "Design, social impact, communications", "Wing 3"],
  ["Junior-Senior Mentorship Liaison", "Buddy connects, tech talks, placement prep", "Wing 4"]
];
export default function AboutPage() {
  const db = readDB();
  const social = db.events.filter((e: any) => e.category === "Social Impact");
  return (
    <div className="space-y-8">
      <div><h1 className="font-display text-3xl font-bold">Governance & Community</h1><p className="text-muted">Student-led, faculty-guided. Four working wings keep learning, building and uplift in motion.</p></div>
      <div className="grid gap-4 md:grid-cols-2">{TEAM.map(([t, d, tag]) => (<div key={t} className="glass p-5"><p className="chip">{tag}</p><h2 className="mt-2 font-bold">{t}</h2><p className="text-sm text-muted">{d}</p></div>))}</div>
      <section className="glass p-6"><h2 className="font-display text-xl font-bold">Social impact track</h2><p className="text-sm text-muted">Digital literacy, campus sustainability, community workshops.</p><div className="mt-3 grid gap-2">{social.map((e: any) => (<p key={e.id} className="text-sm">• {e.title} — {e.date}</p>))}{social.length === 0 && <p className="text-sm text-muted">Impact activities appear here once published.</p>}</div></section>
    </div>
  );
}
