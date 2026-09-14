import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold tracking-widest text-cyan-300">404</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Signal lost in space</h1>
      <p className="mt-2 max-w-md text-muted">The page you reached doesn&apos;t exist or has been moved. Return to the community command center.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">Back home</Link>
        <Link href="/events" className="btn-ghost">Browse events</Link>
      </div>
    </div>
  );
}
