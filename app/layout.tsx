import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { Activity, ShieldCheck, Video, Headphones, Settings } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LinguaBridge AI — True Real-Time Production Voice Interpreter',
  description: 'Ultra-low-latency bidirectional streaming translation for high-stakes technical interviews powered by Gemini Live and Claude.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen flex flex-col justify-between">
        {/* Navigation Bar */}
        <header className="w-full border-b border-white/10 glass-panel sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-yellow-400 via-amber-500 to-rose-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Headphones className="w-5 h-5 text-slate-950 font-bold" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                  LinguaBridge
                </span>
                <span className="text-xl font-extrabold text-white ml-1">AI</span>
                <span className="ml-2 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Live Streaming
                </span>
              </div>
            </Link>

            <nav className="flex items-center space-x-2 sm:space-x-4">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition flex items-center gap-1.5"
              >
                <Video className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Interview Bridge</span>
              </Link>
              <Link
                href="/settings/providers"
                className="px-3 py-1.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition flex items-center gap-1.5"
              >
                <Settings className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">Provider Diagnostics</span>
              </Link>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 hover:bg-emerald-900/40 transition flex items-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>Health API</span>
              </a>
            </nav>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-white/10 glass-panel py-6 text-center text-xs text-slate-400">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Production Real-Time Architecture • Gemini Live BidiGenerateContent & Claude Intelligence</span>
            </div>
            <div>
              <span>Developed by </span>
              <a
                href="https://github.com/kishorsv/LinguaBridge_translate"
                target="_blank"
                rel="noreferrer"
                className="text-amber-400 hover:underline font-semibold"
              >
                Kishor S V
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
