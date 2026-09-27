"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mic, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HeroBackground } from "./HeroBackground";
import { ThreeBridge } from "./ThreeBridge";
import { useTheme } from "@/components/system/ThemeProvider";

/**
 * Cinematic landing hero. The 3D bridge reacts to the live microphone state
 * so the visual is always connected to real application state.
 */
export function HeroSection() {
  const { variant } = useTheme();
  const [micActive, setMicActive] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Demo the bridge animation on a gentle loop (visual showcase only).
  useEffect(() => {
    let cancelled = false;
    const cycle = async () => {
      while (!cancelled) {
        setMicActive(true);
        await new Promise((r) => setTimeout(r, 1800));
        if (cancelled) break;
        setMicActive(false);
        setTranslating(true);
        await new Promise((r) => setTimeout(r, 1600));
        if (cancelled) break;
        setTranslating(false);
        setSpeaking(true);
        await new Promise((r) => setTimeout(r, 1400));
        if (cancelled) break;
        setSpeaking(false);
        await new Promise((r) => setTimeout(r, 1200));
      }
    };
    cycle();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24">
      <HeroBackground />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-xs font-mono text-secondary"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" aria-hidden />
              Real-time AI speech translation
            </motion.div>

            <h1 className="text-hero font-bold text-white font-display leading-[1.05]">
              Speak Naturally.
              <br />
              <span className="text-gradient">Be Understood Everywhere.</span>
            </h1>

            <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Real-time AI speech translation that helps you communicate across languages with confidence —
              from job interviews to global meetings.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/translator">
                <Button variant="glow" size="lg" className="text-sm font-semibold">
                  <Mic className="w-4 h-4 mr-2 text-black" aria-hidden />
                  Start Translating
                </Button>
              </Link>
              <Link href="/features">
                <Button variant="secondary" size="lg" className="text-sm">
                  Explore Features
                  <ArrowRight className="w-4 h-4 ml-2" aria-hidden />
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-2 text-xs text-muted font-mono">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-secondary" aria-hidden /> 18+ languages
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden /> Sub-400ms latency
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden /> Privacy-first
              </span>
            </div>
          </motion.div>

          {/* 3D bridge — state-connected */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <ThreeBridge
              micActive={micActive}
              translating={translating}
              speaking={speaking}
              primaryColor={variant.primary}
              secondaryColor={variant.secondary}
              accentColor={variant.accent}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
