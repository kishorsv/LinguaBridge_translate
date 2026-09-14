import { readDB } from "@/lib/db";
import GlassCard from "@/components/premium/GlassCard";
import StatusDot from "@/components/premium/StatusDot";
import { SectionHeading } from "@/components/premium/Section";
import LeaderboardClient from "@/components/leaderboard/LeaderboardClient";
export const dynamic = "force-dynamic";
/** PHASE 2.6+ — Leaderboard with period filters (weekly / monthly / semester / all-time). Live DB. */
export default function LeaderboardPage() {
  const db = readDB();
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Gamified ranking" title="Community Leaderboard" sub="Live points from workshops, coding, hackathons, projects and service. Filter by period." status={{ label: `${db.users.length} members`, tone: "amber" }} />
      <LeaderboardClient users={db.users} points={db.points} badges={db.badges} />
      <GlassCard className="p-5"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold">External practice resources</p><StatusDot label="Reference only" tone="gray" /></div><p className="mt-1 text-sm text-muted">No live API integration — these are official links students use for extra practice: <a className="text-cyanx" href="https://www.hackerrank.com" target="_blank" rel="noreferrer">HackerRank</a> · <a className="text-cyanx" href="https://leetcode.com" target="_blank" rel="noreferrer">LeetCode</a> · <a className="text-cyanx" href="https://www.codechef.com" target="_blank" rel="noreferrer">CodeChef</a>. Points on this board only come from solves inside this community arena.</p></GlassCard>
    </div>
  );
}
