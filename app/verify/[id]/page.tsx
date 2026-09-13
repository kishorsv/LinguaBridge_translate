"use client";
import { useEffect, useState } from "react";
export default function VerifyPage({ params }: { params: { id: string } }) {
  const [c, setC] = useState<any>(undefined);
  useEffect(() => { fetch(`/api/certificates?code=${params.id}`).then((r) => r.json()).then((d) => setC(d.certificate)); }, [params.id]);
  return (
    <div className="mx-auto max-w-lg">
      <div className="glass p-8 text-center">
        <p className="chip">Public verification</p>
        <h1 className="mt-2 font-display text-2xl font-bold">/{params.id}</h1>
        {c === undefined && <p className="mt-4 text-muted">Checking registry…</p>}
        {c === null && <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">Certificate not found or revoked.</p>}
        {c && <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5"><p className="font-display text-xl font-bold">{c.studentName}</p><p className="text-sm">{c.event} · {c.type}</p><p className="text-xs text-muted">{c.date} · Status: {c.status}</p></div>}
        <p className="mt-4 text-xs text-muted">Community recognitions — official only when institution-approved.</p>
      </div>
    </div>
  );
}
