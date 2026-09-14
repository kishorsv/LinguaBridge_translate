import { readDB, writeDB, nowISO } from "./db";
import type { CommunitySettings, MentorProfile } from "./types";

/**
 * Community content settings — everything admin-configurable per spec.
 * Backward compatible: any missing field falls back to DEFAULT_SETTINGS,
 * so existing databases never break.
 */
export const DEFAULT_SETTINGS: CommunitySettings = {
  communityName: "TechSprint",
  tagline: "Learn Together. Build Together. Uplift Together.",
  vision: "A student-led technical & social community focused on practical skills, innovation, collaboration and industry readiness.",
  mission: "Equip students with real skills, real projects and real connections through workshops, hackathons, coding, mentorship and social impact.",
  description: "Official student-led technical and social community: practical skills, innovation, collaboration and industry readiness.",
  contactEmail: "community@techsprint.college.edu",
  department: "Department of Computer Science & Engineering",
  facultyAdvisor: "Set in Admin → Site Settings",
  studentLead: "Set in Admin → Site Settings",
  github: "https://github.com/kishorsv",
  linkedin: "",
  mentors: [],
  updatedAt: "",
};

export function getSettings(): CommunitySettings {
  const db = readDB();
  const stored = (db.settings && typeof db.settings === "object" ? db.settings : {}) as Partial<CommunitySettings>;
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    mentors: Array.isArray(stored.mentors) ? stored.mentors : [],
  };
}

export function parseMentors(text: string | null | undefined): MentorProfile[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, dept, topics] = line.split("|").map((s) => (s || "").trim());
      return {
        name: name || "Mentor",
        department: dept || "CSE",
        topics: topics ? topics.split(",").map((t) => t.trim()).filter(Boolean) : [],
      };
    });
}

export function mentorsToText(mentors: MentorProfile[]): string {
  return mentors
    .map((m) => `${m.name} | ${m.department} | ${m.topics.join(", ")}`)
    .join("\n");
}

export function saveSettings(fields: Partial<CommunitySettings>, mentorsText?: string): CommunitySettings {
  const db = readDB();
  const next: CommunitySettings = {
    ...getSettings(),
    ...fields,
    mentors: parseMentors(mentorsText),
    updatedAt: nowISO(),
  };
  db.settings = next;
  writeDB(db);
  return next;
}