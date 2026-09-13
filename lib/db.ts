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
  ideas: any[];
}

const EMPTY: DB = {
  users: [], events: [], workshops: [], registrations: [], attendance: [],
  hackathons: [], projects: [], certificates: [], badges: [], points: [],
  resources: [], announcements: [], notifications: [], feedback: [],
  challenges: [], submissions: [], gallery: [], aitools: [], techtalks: [], checklists: [], ideas: []
};

export function readDB(): DB {
  const base: DB = { ...EMPTY };
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) { writeDB(base); return structuredClone(base); }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const parsed = JSON.parse(raw || "{}");
  base.ideas = Array.isArray(parsed.ideas) ? parsed.ideas : [];
  const out = { ...base, ...parsed, ideas: base.ideas };
  writeDB(out);
  return structuredClone(out);
}

export function writeDB(db: DB) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

export function nowISO() { return new Date().toISOString(); }
export function uid(prefix = "id") { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
