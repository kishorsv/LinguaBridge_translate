"use client";
export function ApprovalsTab({ content, act }: { content: any; act: (u: string, i?: RequestInit) => void }) {
  const pending = (content?.projects || []).filter((p: any) => p.status === "pending");
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="font-bold">Approval workflow — pending → review → approved / rejected → published</h2>
      <p className="text-sm text-muted">Student project submissions queue here. Approved items publish to the showcase.</p>
      <div className="mt-3 grid gap-2">
        {pending.map((p: any) => (
          <div key={p.id} className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm">
            <p><span className="chip">pending review</span></p>
            <p className="mt-1 font-bold">{p.name} <span className="font-normal text-muted">· {p.category} · by {(p.team || []).join(", ")}</span></p>
            <p className="text-muted">{p.description}</p>
            <div className="mt-2 flex gap-2">
              <button className="btn-primary !px-3 !py-1.5 !text-xs" onClick={() => act("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "approve-project", id: p.id }) })}>Approve + publish</button>
              <button className="btn-ghost !px-3 !py-1.5 !text-xs !text-rose-300" onClick={() => act("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "reject-project", id: p.id }) })}>Reject</button>
            </div>
          </div>
        ))}
        {pending.length === 0 && <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-muted">Queue clear — nothing pending review.</p>}
      </div>
    </div>
  );
}
