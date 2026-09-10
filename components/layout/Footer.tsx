import React from "react";
import Link from "next/link";
import { Globe, Shield, Terminal, Heart, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-background/80 backdrop-blur-xl pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-cyan-400 to-violet-600 p-[1.5px]">
                <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
                  <Globe className="w-4 h-4 text-cyan-400" />
                </div>
              </div>
              <span className="font-bold text-lg text-white font-sans">
                LinguaBridge <span className="text-cyan-400">AI</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              Real-time multilingual speech translation empowering people to communicate
              naturally during online conversations, interviews, meetings, and global collaborations.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-muted border border-white/5 text-[11px] text-gray-400">
              <Shield className="w-3 h-3 text-cyan-400" />
              <span>Translates speech • Never impersonates answers</span>
            </div>
          </div>

          {/* Product */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Product</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/translator" className="hover:text-cyan-400 transition-colors">
                  Live Translator Room
                </Link>
              </li>
              <li>
                <Link href="/interview-practice" className="hover:text-cyan-400 transition-colors">
                  Interview Practice Mode
                </Link>
              </li>
              <li>
                <Link href="/languages" className="hover:text-cyan-400 transition-colors">
                  Language Directory
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-cyan-400 transition-colors">
                  4-Step Pipeline
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-cyan-400 transition-colors">
                  Pricing Plans
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Hub */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/dashboard" className="hover:text-cyan-400 transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/sessions" className="hover:text-cyan-400 transition-colors">
                  Session History
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-cyan-400 transition-colors">
                  Real-time Analytics
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-cyan-400 transition-colors">
                  Preferences & Audio
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-violet-400" />
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Trust & Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/privacy" className="hover:text-cyan-400 transition-colors">
                  Privacy & Audio Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-cyan-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-cyan-400 transition-colors">
                  Data Deletion
                </Link>
              </li>
              <li>
                <span className="text-xs text-cyan-400/80 font-mono">Status: 99.98% Healthy</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} LinguaBridge AI. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted for seamless human connection across 18+ languages
          </p>
        </div>
      </div>
    </footer>
  );
}

