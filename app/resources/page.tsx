import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
export default function ResourcesPage() {
  const db = readDB();
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold">Resource Library</h1><p className="text-muted">Admin-published PDFs, links, videos and notes.</p></div>
      <div className="grid gap-4 md:grid-cols-2">{db.resources.map((r: any) => (<article key={r.id} className="glass p-5"><p className="chip">{r.category} · {r.type}</p><h2 className="mt-2 font-bold">{r.title}</h2><p className="text-sm text-muted">{r.description}</p><a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-cyanx">Open →</a></article>))}{db.resources.length === 0 && <p className="glass p-8 text-muted">No resources yet.</p>}</div>
    </div>
  );
}
