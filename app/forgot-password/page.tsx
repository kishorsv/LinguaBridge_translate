"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => {
      /* identical response either way — never reveal account existence */
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="glass p-8">
        <h1 className="font-display text-2xl font-bold">Reset your password</h1>

        {sent ? (
          <>
            <p className="mt-3 text-sm text-slate-300">
              If that email is registered, a reset link is on its way.
            </p>
            <p className="mt-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-muted">
              No email service configured yet? The community team can share your
              single-use link from <b className="text-slate-200">Admin → Security</b> — it expires
              in 30 minutes and can only be used once.
            </p>
            <Link href="/login" className="btn-ghost mt-5 inline-flex">
              Back to login
            </Link>
          </>
        ) : (
          <form onSubmit={submit} className="mt-5 grid gap-4">
            <div>
              <label className="label" htmlFor="email">
                Registered email
              </label>
              <input
                id="email"
                className="input"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="btn-primary justify-center" disabled={loading}>
              {loading ? "Sending…" : "Send reset link"}
            </button>
            <p className="text-sm text-muted">
              Remembered it?{" "}
              <Link href="/login" className="text-cyanx">
                Back to login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
