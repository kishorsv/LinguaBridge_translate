"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function RegisterPage() {
  const r = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", department: "CSE", semester: "Sem 3" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await res.json(); setLoading(false);
    if (!res.ok) { setErr(d.error || "Registration failed"); return; }
    // NOTE: no r.refresh() here — calling it in the same tick as push() races the
    // navigation and can strand the user on /register. The navbar re-fetches
    // /api/auth/me on mount, so the UI updates without it.
    r.push("/dashboard");
  }
  const inp = "input";
  return (
    <div className="mx-auto max-w-md">
      <div className="glass p-8">
        <h1 className="font-display text-2xl font-bold">Join TechSprint</h1>
        <p className="mt-1 text-sm text-muted">Free for department students. Earn points from day one.</p>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          <div><label className="label" htmlFor="n">Full name</label><input id="n" className={inp} required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="e">College email</label><input id="e" className={inp} type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Department</label><input className={inp} value={f.department} onChange={(e) => setF({ ...f, department: e.target.value })} /></div>
            <div><label className="label">Semester</label><input className={inp} value={f.semester} onChange={(e) => setF({ ...f, semester: e.target.value })} /></div>
          </div>
          <div><label className="label" htmlFor="p">Password (8+ chars)</label><input id="p" className={inp} type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          {err && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{err}</p>}
          <button className="btn-primary justify-center" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
        </form>
        <p className="mt-4 text-sm text-muted">Have an account? <Link href="/login" className="text-cyanx">Login</Link></p>
      </div>
    </div>
  );
}
