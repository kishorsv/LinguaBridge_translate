"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/system/ThemeProvider";

/**
 * Cinematic hero environment — animated aurora, drifting particles and a
 * subtle perspective grid. Calm enough to keep copy fully readable.
 * Respects prefers-reduced-motion (static when disabled).
 */
export function HeroBackground() {
  const { variant } = useTheme();
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    interface Particle {
      x: number;
      y: number;
      r: number;
      speed: number;
      drift: number;
      alpha: number;
    }
    let particles: Particle[] = [];

    const hexToRgb = (hex: string) => {
      const h = hex.replace("#", "");
      const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(60, Math.floor((width * height) / 18000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        speed: Math.random() * 0.25 + 0.05,
        drift: (Math.random() - 0.5) * 0.15,
        alpha: Math.random() * 0.5 + 0.2,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const secondary = hexToRgb(variant.secondary);
      const accent = hexToRgb(variant.accent);

      for (const p of particles) {
        const y = (p.y + t * p.speed) % height;
        const x = p.x + Math.sin(t * 0.0004 + p.y) * 12 + p.drift * t * 0.02;
        ctx.beginPath();
        ctx.arc(((x % width) + width) % width, y, p.r, 0, Math.PI * 2);
        const tw = (Math.sin(t * 0.001 + p.x) + 1) / 2;
        ctx.fillStyle = `rgba(${Math.round(secondary.r * (1 - tw) + accent.r * tw)}, ${Math.round(
          secondary.g * (1 - tw) + accent.g * tw
        )}, ${Math.round(secondary.b * (1 - tw) + accent.b * tw)}, ${p.alpha})`;
        ctx.fill();
      }
    };

    let t = 0;
    const loop = () => {
      t += 16;
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    if (reduced) {
      draw(0);
    } else {
      loop();
    }

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [variant.secondary, variant.accent, reduced]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* Aurora blobs */}
      <motion.div
        animate={
          reduced
            ? undefined
            : { x: [0, 40, -20, 0], y: [0, -30, 20, 0], rotate: [0, 4, -2, 0], scale: [1, 1.08, 0.98, 1] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="aurora-blob absolute -top-32 -left-24 w-[42rem] h-[42rem] rounded-full opacity-60"
        style={{ background: `radial-gradient(circle, rgb(var(--c-primary) / 0.5), transparent 65%)`, filter: "blur(60px)" }}
      />
      <motion.div
        animate={
          reduced
            ? undefined
            : { x: [0, -30, 25, 0], y: [0, 20, -25, 0], rotate: [0, -3, 2, 0], scale: [1, 1.05, 1.02, 1] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="aurora-blob absolute top-1/3 -right-32 w-[36rem] h-[36rem] rounded-full opacity-55"
        style={{ background: `radial-gradient(circle, rgb(var(--c-accent) / 0.45), transparent 65%)`, filter: "blur(70px)" }}
      />
      <motion.div
        animate={reduced ? undefined : { x: [0, 20, -15, 0], y: [0, -15, 10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="aurora-blob absolute -bottom-24 left-1/4 w-[30rem] h-[30rem] rounded-full opacity-50"
        style={{ background: `radial-gradient(circle, rgb(var(--c-secondary) / 0.4), transparent 65%)`, filter: "blur(65px)" }}
      />

      {/* Floating language glyphs */}
      {!reduced && (
        <div className="absolute inset-0">
          {["ಕ", "A", "あ", "Ñ", "ನ", "Ü", "م", "한"].map((glyph, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ y: [0, -18, 0], opacity: [0.12, 0.3, 0.12] }}
              transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
              className="absolute text-2xl font-display text-white select-none"
              style={{ left: `${12 + i * 11}%`, top: `${20 + (i % 4) * 16}%` }}
              aria-hidden
            >
              {glyph}
            </motion.span>
          ))}
        </div>
      )}

      {/* Perspective grid */}
      <div className="absolute inset-0 grid-backdrop" />

      {/* Particle field */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Bottom fade into page */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
