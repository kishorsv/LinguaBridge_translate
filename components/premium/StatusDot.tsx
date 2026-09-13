import { cn } from "@/lib/cn";

const TONE: Record<string, string> = {
  green: "bg-emerald-400/15 text-emerald-300 border-emerald-400/25",
  blue: "bg-sky-400/15 text-sky-300 border-sky-400/25",
  amber: "bg-amber-400/15 text-amber-300 border-amber-400/25",
  violet: "bg-violet-400/15 text-violet-300 border-violet-400/25",
  rose: "bg-rose-400/15 text-rose-300 border-rose-400/25",
  gray: "bg-white/5 text-slate-300 border-white/10",
};

/** Small live status pill with pulsing dot. */
export default function StatusDot({ label, tone = "green" }: { label: string; tone?: keyof typeof TONE }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold", TONE[tone])}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
      </span>
      {label}
    </span>
  );
}
