"use client";

import { useEffect, useState } from "react";

/**
 * Admin → Security: outstanding single-use password-reset links.
 *
 * This is the delivery path when no email service is configured — the admin
 * copies the link and hands it to the student. Links expire after 30 minutes.
 */
export function SecurityTab() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    fetch("/api/auth/reset-requests")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setErr(d.error);
        else setRows(d.requests || []);
      })
      .catch(() => setErr("Could not load reset requests."));
  }, []);

  async function copy(link: string, id: string) {
    try {
      await navigator.clipboard.writeText(window.location.origin + link);
      setCopied(id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      /* clipboard unavailable — the input below still allows manual copy */
    }
  }

  return (
    <div className="glass p-6">
      <h2 className="font-display text-xl font-bold">Password resets</h2>
      <p className="mt-1 text-sm text-muted">
        Single-use links expire after 30 minutes. Copy one and share it with the student —
        it stops working the moment it is used.
      </p>

      {err && (
        <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {err}
        </p>
      )}

      {rows === null && !err && (
        <p className="mt-4 text-sm text-muted">Loading reset requests…</p>
      )}

      {rows !== null && rows.length === 0 && (
        <p className="mt-4 text-sm text-muted">
          No pending reset requests. When a student submits “Forgot password”, their
          single-use link appears here.
        </p>
      )}

      {rows !== null && rows.length > 0 && (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{r.email}</p>
                  <p className="text-xs text-muted">
                    Requested {new Date(r.createdAt).toLocaleString()} · expires{" "}
                    {new Date(r.expiresAt).toLocaleTimeString()}
                  </p>
                </div>
                <button type="button" onClick={() => copy(r.link, r.id)} className="btn-ghost !py-1.5 text-xs">
                  {copied === r.id ? "Copied ✓" : "Copy reset link"}
                </button>
              </div>
              <input
                readOnly
                value={window.location.origin + r.link}
                onFocus={(e) => e.currentTarget.select()}
                aria-label={`Reset link for ${r.email}`}
                className="input mt-3 text-xs"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
