import Link from "next/link";
import GlassCard from "@/components/premium/GlassCard";
import type { HomeCtx } from "@/lib/home-ctx";

export default function JoinCommunity({ ctx }: { ctx: HomeCtx }) {
  const { cfg } = ctx;
  const philosophy = cfg.tagline || "Learn Together. Build Together. Uplift Together.";
  return (
    <section className="scroll-mt-24">
      <GlassCard glow className="p-8 text-center md:p-12">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Ready to join?</h2>
        <p className="mt-2 text-sm text-muted">{philosophy}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/register" className="btn-primary">Join Community</Link>
          <Link href="/events" className="btn-ghost">Explore Events</Link>
        </div>
      </GlassCard>
    </section>
  );
}
