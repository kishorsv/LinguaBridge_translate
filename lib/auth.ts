import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { readDB } from "./db";
import type { Role, User } from "./types";

const COOKIE = "ts_session";
export function secret() { return process.env.JWT_SECRET || "dev-only-insecure-secret-change-me-32chars!!"; }
export async function hashPassword(pw: string) { return bcrypt.hash(pw, 10); }
export async function verifyPassword(pw: string, hash: string) { return bcrypt.compare(pw, hash); }
export function signToken(u: { id: string; email: string; role: string; name: string }) {
  return jwt.sign({ sub: u.id, email: u.email, role: u.role, name: u.name }, secret(), { expiresIn: "7d" });
}
export function verifyToken(token: string): { sub: string; email: string; role: Role; name: string } | null {
  try { return jwt.verify(token, secret()) as any; } catch { return null; }
}
export function getSession() {
  const c = cookies().get(COOKIE)?.value;
  if (!c) return null;
  return verifyToken(c);
}
export function currentUser(): User | null {
  const s = getSession();
  if (!s) return null;
  const db = readDB();
  const u = db.users.find((x: User) => x.id === s.sub && x.isActive !== false);
  return u || null;
}
export const SESSION_COOKIE = COOKIE;
export function isAdminRole(role?: string) {
  return ["SUPER_ADMIN", "FACULTY_ADVISOR", "STUDENT_LEAD", "EVENT_COORDINATOR", "CONTENT_MANAGER"].includes(role || "");
}
