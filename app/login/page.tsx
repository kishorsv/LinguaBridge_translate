"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Lock, ArrowRight, Shield, Sparkles, User, Terminal } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("kishor@linguabridge.ai");
  const [password, setPassword] = useState("••••••••");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (demoRole?: "USER" | "ADMIN") => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: demoRole === "ADMIN" ? "admin@linguabridge.ai" : email,
          password,
          demoRole,
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(demoRole === "ADMIN" ? "/admin" : "/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-cyan-400 to-violet-600 p-[1.5px] shadow-glow-cyan">
              <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
                <Globe className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <span className="font-bold text-2xl text-white">LinguaBridge AI</span>
          </Link>
          <h2 className="text-xl font-bold text-white pt-2">Sign in to your account</h2>
          <p className="text-xs text-gray-400">
            Access your live translation rooms and interview practice history.
          </p>
        </div>

        {/* Quick Demo Login Presets */}
        <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 space-y-2">
          <span className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider block text-center">
            ⚡ 1-Click Demo Evaluation Sign-In
          </span>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleLogin("USER")}
              isLoading={isLoading}
              className="text-xs"
            >
              <User className="w-3.5 h-3.5 mr-1 text-cyan-400" />
              Demo User
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleLogin("ADMIN")}
              isLoading={isLoading}
              className="text-xs"
            >
              <Terminal className="w-3.5 h-3.5 mr-1 text-violet-400" />
              Demo Admin
            </Button>
          </div>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-surface-muted border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <Button
              type="submit"
              variant="glow"
              size="md"
              className="w-full font-semibold"
              isLoading={isLoading}
            >
              Sign In
              <ArrowRight className="w-4 h-4 ml-2 text-black" />
            </Button>
          </form>

          <div className="text-center pt-2 text-xs text-gray-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-cyan-400 hover:underline">
              Create an account
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

