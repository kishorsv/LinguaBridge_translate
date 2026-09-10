import React from "react";
import { Globe, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 flex items-center justify-center animate-pulse">
          <Globe className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: "6s" }} />
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
        <span>Loading LinguaBridge Neural Stream...</span>
      </div>
    </div>
  );
}

