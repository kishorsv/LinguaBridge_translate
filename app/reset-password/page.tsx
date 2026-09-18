"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Token comes from the emailed/shared link. Read from the URL on the client
  // (deliberately not useSearchParams, which requires a Suspense boundary and
  // breaks static generation of this page).
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
    setReady(true);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password !== confirm) {
      setErr("Passwords do not match.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr(data.error || "Could not reset your password.");
      return;
    }
    setDone(true);
  }

  if (!ready) {
    return (
      <div className="glass mx-auto max-w-md p-8 text-center text-muted">Loading…</div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md">
        <div className="glass p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Password updated</h1>
          <p className="mt-2 text-sm text-slate-300">
            Your password has been changed. You can now log in with your new password.
          </p>
          <Link href="/login" className="btn-primary mt-5 inline-flex">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md">
        <div className="glass p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Invalid reset link</h1>
          <p className="mt-2 text-sm text-slate-300">
            This link is missing its token. Links expire after 30 minutes and can only be
            used once — request a fresh one.
          </p>
          <Link href="/forgot-password" className="btn-primary mt-5 inline-flex">
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="glass p-8">
        <h1 className="font-display text-2xl font-bold">Choose a new password</h1>
        <p className="mt-1 text-sm text-muted">
          Minimum 8 characters. This link can only be used once.
        </p>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          <div>
            <label className="label" htmlFor="pw">
              New password
            </label>
            <input
              id="pw"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="pw2">
              Confirm new password
            </label>
            <input
              id="pw2"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {err && (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {err}
            </p>
          )}
          <button className="btn-primary justify-center" disabled={loading}>
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
