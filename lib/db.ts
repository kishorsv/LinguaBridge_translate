import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export interface DB {
  users: any[]; events: any[]; workshops: any[]; registrations: any[];
  attendance: any[]; hackathons: any[]; projects: any[]; certificates: any[];
  badges: any[]; points: any[]; resources: any[]; announcements: any[];
  notifications: any[]; feedback: any[]; challenges: any[]; submissions: any[];
  gallery: any[]; aitools: any[]; techtalks: any[]; checklists: any[];
  ideas: any[]; settings: any; hackathonTeams: any[]; mentorshipRequests: any[];
  /** Single-use password-reset tokens (30 min TTL). Admin-delivered when no email service is configured. */
  passwordResets: any[];
}

const EMPTY: DB = {
  users: [], events: [], workshops: [], registrations: [], attendance: [],
  hackathons: [], projects: [], certificates: [], badges: [], points: [],
  resources: [], announcements: [], notifications: [], feedback: [],
  challenges: [], submissions: [], gallery: [], aitools: [], techtalks: [], checklists: [], ideas: [],
  settings: {}, hackathonTeams: [], mentorshipRequests: [], passwordResets: []
};

export function readDB(): DB {
  const base: DB = { ...EMPTY };
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) { writeDB(base); return structuredClone(base); }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const parsed = JSON.parse(raw || "{}");
  base.ideas = Array.isArray(parsed.ideas) ? parsed.ideas : [];
  const out = { ...base, ...parsed, ideas: base.ideas };
  // NOTE: reads are read-only. Mutations persist via writeDB in POST/PATCH routes.
  // (Writing on every read caused parallel build workers to race on db.json.)
  return structuredClone(out);
}

/** Blocking sleep (sync fs code can't await). Uses Atomics.wait when available. */
function sleepSync(ms: number) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  } catch { /* environments without SharedArrayBuffer: brief spin */ }
  const until = Date.now() + ms;
  while (Date.now() < until) { /* fallback */ }
}

/** Atomic write with retry — tolerant of OneDrive/AV temporarily locking db.json. */
export function writeDB(db: DB) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const payload = JSON.stringify(db, null, 2);
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, payload);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.renameSync(tmp, DB_FILE);
      return;
    } catch {
      sleepSync(40 * (attempt + 1));
    }
  }
  // Fallback: direct write if rename stayed locked (non-atomic but keeps the app working).
  try { fs.writeFileSync(DB_FILE, payload); fs.rmSync(tmp, { force: true }); } catch { /* keep tmp for diagnosis */ }
}


export function nowISO() { return new Date().toISOString(); }
export function uid(prefix = "id") { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
