/**
 * Route-transition skeleton — the professional loading state the spec asks for.
 * Rendered by Next.js while a route segment is being prepared.
 */
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28" aria-busy="true" aria-live="polite">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="mt-3 h-4 w-80 animate-pulse rounded bg-white/[0.04]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="glass h-44 animate-pulse" />
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
