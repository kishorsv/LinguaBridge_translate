import { readDB } from "@/lib/db";
import { stats, leaderboard } from "@/lib/gamify";
import { getSettings } from "@/lib/settings";
import type { HomeCtx } from "@/lib/home-ctx";
import HeroSection from "@/components/home/HeroSection";
import CommandCenter from "@/components/home/CommandCenter";
import EventsSection from "@/components/home/EventsSection";
import LearningCodingHack from "@/components/home/LearningCodingHack";
import MentorshipProjects from "@/components/home/MentorshipProjects";
import LeaderboardImpact from "@/components/home/LeaderboardImpact";
import JoinCommunity from "@/components/home/JoinCommunity";

export const dynamic = "force-dynamic";

export default function Home() {
  const db = readDB();
  const s = stats();
  const cfg = getSettings();
  const lb = leaderboard(6);
  const ctx: HomeCtx = { db, s, cfg, lb };
  return (
    <div className="space-y-24 pb-12">
      <HeroSection ctx={ctx} />
      <CommandCenter ctx={ctx} />
      <EventsSection ctx={ctx} />
      <LearningCodingHack ctx={ctx} />
      <MentorshipProjects ctx={ctx} />
      <LeaderboardImpact ctx={ctx} />
      <JoinCommunity ctx={ctx} />
    </div>
  );
}
