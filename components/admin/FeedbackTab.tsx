"use client";
export function FeedbackTab({ feedback, announcements }: { feedback: any[]; announcements: any[]; act: (u: string, i?: RequestInit) => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Recent feedback ({feedback.length})</h2>
        <div className="mt-2 grid max-h-96 gap-2 overflow-auto text-sm">
          {feedback.map((f: any) => <div key={f.id} className="rounded-xl border border-white/10 p-2">{"★".repeat(Math.min(5, f.rating || 5))} {f.message} <span className="text-muted">— {f.userName} · wants: {f.topic || "—"}</span></div>)}
          {feedback.length === 0 && <p className="text-sm text-muted">No feedback yet.</p>}
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="font-bold">Latest announcements</h2>
        <div className="mt-2 grid gap-2 text-sm">{(announcements || []).slice(-6).reverse().map((a: any) => <div key={a.id} className="rounded-xl border border-white/10 p-2"><b>{a.title}</b><p className="text-muted">{a.body}</p></div>)}</div>
      </div>
    </div>
  );
}
