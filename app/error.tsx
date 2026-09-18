"use client";

import { useEffect } from "react";

/**
 * Route-level error boundary (Next.js App Router).
 *
 * Guarantees a controlled, readable page whenever ANY segment fails to render —
 * instead of a blank screen or a raw overlay. The real error is still logged to
 * the console so it is never silently swallowed.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the real cause in the console — do not hide it.
    console.error("[route error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="glass w-full max-w-lg p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
        <p className="mt-2 text-sm text-slate-300">
          This section failed to load. The rest of the site is still available.
        </p>
        {error?.digest ? (
          <p className="mt-3 text-xs text-slate-500">Error ID: {error.digest}</p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <a href="/" className="btn-ghost">
            Go to homepage
          </a>
        </div>
      </div>
    </div>
  );
}
