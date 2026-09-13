import GlassCard from "@/components/premium/GlassCard";
import AnimatedNumber from "@/components/premium/AnimatedNumber";
import StatusDot from "@/components/premium/StatusDot";

/** Shared section heading for premium pages. */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  status,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  status?: { label: string; tone?: string };
}) {
  return (
    <div className="space-y-2">
      {eyebrow && <p className="chip w-fit">{eyebrow}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
        {status && <StatusDot label={status.label} tone={(status.tone as "green" | "blue" | "amber" | "violet" | "rose" | "gray") || "green"} />}
      </div>
      {sub && <p className="max-w-2xl text-sm text-muted">{sub}</p>}
    </div>
  );
}

/** Live DB stat tile with animated counter. */
export function StatTile({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <GlassCard glow={accent} className="p-5">
      <p className={`font-display text-3xl font-bold sm:text-4xl ${accent ? "text-cyanx" : ""}`}>
        <AnimatedNumber value={value} />
      </p>
      <p className="mt-1 text-sm font-semibold">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </GlassCard>
  );
}
