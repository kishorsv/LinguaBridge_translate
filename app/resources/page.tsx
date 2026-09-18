import Link from "next/link";
import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";

/** Lenient category match: "web-development" matches "Web Development", "ai-ml" matches "AI / ML". */
function categoryMatches(resourceCategory: string, wanted: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const rc = norm(resourceCategory);
  const w = norm(wanted);
  if (!rc || !w) return false;
  return rc === w || rc.includes(w) || w.includes(rc);
}

export default function ResourcesPage({ searchParams }: { searchParams: { category?: string } }) {
  const db = readDB();
  const wanted = searchParams.category || "";
  const all = db.resources.filter((r: any) => r.status === "published" || !r.status);
  const list = wanted ? all.filter((r: any) => categoryMatches(r.category, wanted)) : all;
  const categories = [...new Set(all.map((r: any) => r.category))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Resource Library</h1>
        <p className="text-muted">Admin-published PDFs, links, videos and notes. {all.length} published.</p>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <Link href="/resources" className={`chip ${!wanted ? "!bg-electric/20 !text-white" : ""}`}>All</Link>
        {categories.map((c) => (
          <Link key={c as string} href={`/resources?category=${encodeURIComponent(String(c))}`} className={`chip ${wanted && categoryMatches(String(c), wanted) ? "!bg-electric/20 !text-white" : ""}`}>{c}</Link>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="glass p-10 text-center">
          <p className="font-display text-lg font-bold">No resources in this category yet.</p>
          <p className="mt-1 text-sm text-muted">Organizers publish new resources regularly — check back soon.</p>
          <Link href="/resources" className="btn-ghost mt-4 !px-4 !py-2 !text-xs">View all resources</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((r: any) => (
            <article key={r.id} className="glass p-5">
              <p className="chip">{r.category} · {r.type}</p>
              <h2 className="mt-2 font-bold">{r.title}</h2>
              <p className="text-sm text-muted">{r.description}</p>
              <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-cyanx">Open →</a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

