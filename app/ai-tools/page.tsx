import { readDB } from "@/lib/db";
export const dynamic = "force-dynamic";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
const ORDER = ["AI Coding", "AI Research", "AI Design", "AI Productivity", "AI Studio", "Prompt Engineering"];
/** PHASE 2.7 — premium AI Tool Explorer. Verified official links only. Live DB. */
export default function AIToolsPage({ searchParams }: { searchParams: { cat?: string } }) {
  const cat = searchParams.cat || "All";
  const db = readDB();
  const list = (cat === "All" ? db.aitools : db.aitools.filter((t: any) => (t.category || "").toLowerCase() === cat.toLowerCase()));
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Admin-curated" title="AI Tool Explorer" sub="Verified public tools only. No private API keys. Each card links to the official site." status={{ label: `${db.aitools.length} tools`, tone: "violet" }} />
      <div className="glass flex flex-wrap gap-2 p-4">
        {["All", ...ORDER].map((c) => (
          <a key={c} href={c === "All" ? "/ai-tools" : `/ai-tools?cat=${encodeURIComponent(c)}`} className={c === cat ? "rounded-full border border-electric/60 bg-gradient-to-r from-electric to-cyanx px-3 py-1.5 text-xs font-semibold text-white" : "rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"}>{c}</a>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((t: any) => (
          <GlassCard key={t.id} className="p-5" glow>
            <p className="chip">{t.category}</p>
            <h2 className="mt-2 font-bold">{t.name}</h2>
            <p className="text-sm text-muted">{t.description}</p>
            <p className="mt-1 text-xs text-muted">Use case: {t.useCase}</p>
            <a href={t.website} target="_blank" rel="noreferrer" className="btn-ghost mt-3 !px-3 !py-1.5 !text-xs">Official site →</a>
          </GlassCard>
        ))}
        {list.length === 0 && <p className="glass p-8 text-muted">No tools in this category yet.</p>}
      </div>
    </div>
  );
}
