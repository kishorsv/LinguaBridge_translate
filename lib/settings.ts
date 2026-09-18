import { readDB, writeDB, nowISO } from "./db";
import type { DB } from "./db";
import type { CommunitySettings, MentorProfile } from "./types";
import { resolvePreset, resolveStyle } from "./bg-presets";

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
  backgroundUrl: "",
  backgroundType: "image",
  backgroundPreset: "aurora",
  backgroundStyle: "",
};

export function getSettings(): CommunitySettings {
  const db = readDB();
  const stored = (db.settings && typeof db.settings === "object" ? db.settings : {}) as Partial<CommunitySettings>;
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    mentors: Array.isArray(stored.mentors) ? stored.mentors : [],
    // Normalise every read so a bad/hand-edited value can never reach the UI.
    backgroundPreset: resolvePreset(stored.backgroundPreset),
    backgroundStyle: resolveStyle(stored.backgroundStyle),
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

/**
 * Persist community settings.
 *
 * IMPORTANT: pass the caller's `db` when the caller will also write that same
 * database afterwards. Without it, the caller's stale copy (read before this
 * call) would overwrite the settings we just saved — silently losing them.
 */
export function saveSettings(fields: Partial<CommunitySettings>, mentorsText?: string, existing?: DB): CommunitySettings {
  const db = existing ?? readDB();
  const base = getSettings();
  const next: CommunitySettings = {
    ...base,
    ...fields,
    // Only touch the mentor directory when it was actually submitted — otherwise
    // a partial save (e.g. background settings) would silently wipe it.
    mentors: typeof mentorsText === "string" ? parseMentors(mentorsText) : base.mentors,
    // Keep the stored value valid so a tampered/typo'd preset never lands in the DB.
    backgroundPreset: resolvePreset(fields.backgroundPreset ?? base.backgroundPreset),
    backgroundStyle: resolveStyle(fields.backgroundStyle ?? base.backgroundStyle),
    updatedAt: nowISO(),
  };
  db.settings = next;
  writeDB(db);
  return next;
}