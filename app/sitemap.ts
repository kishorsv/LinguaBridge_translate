import type { MetadataRoute } from "next";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

function base(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** SEO sitemap: static routes + published event details + active member profiles. */
export default function sitemap(): MetadataRoute.Sitemap {
  const b = base();
  const statics = [
    "", "/events", "/workshops", "/hackathons", "/coding", "/tech-talks",
    "/ai-tools", "/projects", "/resources", "/leaderboard", "/members",
    "/announcements", "/calendar", "/career", "/gaming", "/outcomes",
    "/social-impact", "/about", "/contact", "/translate", "/login", "/register",
  ].map((p) => ({ url: `${b}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));

  const db = readDB();
  const events = db.events
    .filter((e: any) => e.status === "published")
    .map((e: any) => ({ url: `${b}/events/${e.id}`, changeFrequency: "daily" as const, priority: 0.8 }));
  const members = db.users
    .filter((u: any) => u.isActive !== false)
    .map((u: any) => ({ url: `${b}/member/${u.id}`, changeFrequency: "weekly" as const, priority: 0.4 }));

  return [...statics, ...events, ...members];
}
