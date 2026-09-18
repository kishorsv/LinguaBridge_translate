"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function LoginPage() {
  const r = useRouter();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await res.json(); setLoading(false);
    if (!res.ok) { setErr(d.error || "Login failed"); return; }
    // NOTE: no r.refresh() — same-tick push+refresh races the navigation.
    r.push(d.user.role === "STUDENT" ? "/dashboard" : "/admin");
  }
  return (
    <div className="mx-auto max-w-md">
      <div className="glass p-8">
        <h1 className="font-display text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Login to register, track points and earn certificates.</p>
        <p className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-muted">Demo admin: <b className="text-slate-200">admin@techsprint.college.edu</b> / <b className="text-slate-200">Admin@12345</b> (seeded by <code>npm run seed</code>)</p>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" className="input" type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          {err && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{err}</p>}
          <button className="btn-primary justify-center" disabled={loading}>{loading ? "Logging in…" : "Login"}</button>
        </form>
        <p className="mt-4 text-sm text-muted"><Link href="/forgot-password" className="text-cyanx">Forgot password?</Link></p>
        <p className="mt-2 text-sm text-muted">New here? <Link href="/register" className="text-cyanx">Create account</Link></p>
      </div>
    </div>
  );
}
