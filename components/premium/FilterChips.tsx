import { cn } from "@/lib/cn";

export const EVENT_FILTERS = [
  "All",
  "Workshops",
  "Hackathons",
  "Coding",
  "AI",
  "Tech Talks",
  "Career",
  "Gaming",
  "IQ / Logic",
  "Social Impact",
] as const;

/** Server-rendered filter pills. DB categories map onto these labels (see lib/filters.ts). */
export default function FilterChips({ active, base = "/events" }: { active: string; base?: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Event filters">
      {EVENT_FILTERS.map((f) => {
        const isActive = active === f;
        const href = f === "All" ? base : `${base}?filter=${encodeURIComponent(f)}`;
        return (
          <a
            key={f}
            href={href}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              isActive
                ? "border-electric/60 bg-gradient-to-r from-electric to-cyanx text-white shadow-glow"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            )}
          >
            {f}
          </a>
        );
      })}
    </div>
  );
}
