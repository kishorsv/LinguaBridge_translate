import React from "react";
import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6">
      <GlassCard className="max-w-md w-full p-8 text-center space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded border border-cyan-800/40">
            404 &bull; Page Not Found
          </span>
          <h2 className="text-xl font-bold text-white pt-1">Lost in Translation</h2>
          <p className="text-xs sm:text-sm text-gray-400">
            The page or translation room you are looking for does not exist or has ended.
          </p>
        </div>

        <div className="pt-2">
          <Link href="/">
            <Button variant="glow" size="sm" className="font-semibold">
              <Home className="w-3.5 h-3.5 mr-1.5 text-black" />
              Return to Homepage
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

