"use client";
import { useEffect, useRef, useState } from "react";

export const CINEMA_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260808_112712_da9d53df-6d27-4b12-bdf6-aa9dc2622bdf.mp4";

export const EARTH_POSTER =
  "https://cdn.jsdelivr.net/gh/virtualizaSUPerTiny/supertiny@main/planets/earth_day_1k.jpg";

const isReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isMobile = () =>
  typeof window !== "undefined" && window.innerWidth < 768;

const isCoarsePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches;

/**
 * EarthSpaceBackground — premium cinematic Earth/space environment.
 * Layer stack: black base → navy gradients → Earth image/video →
 * atmospheric glow → star field → vignette → readability gradient → grain.
 * Animation: very slow floating on Earth, subtle twinkle on stars,
 * rAF-lerped mouse parallax (desktop only).
 * Fallback: video → Earth image → dark gradient. Never shows white.
 */
export default function EarthSpaceBackground() {
  const earthRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const starsRef = useRef<HTMLDivElement | null>(null);
  const cursor = useRef({ x: 0.5, y: 0.35 });
  const [usePoster, setUsePoster] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const decide = () => setUsePoster(isMobile() || isReducedMotion());
    decide();
    window.addEventListener("resize", decide);
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("resize", decide);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    const v = earthRef.current?.querySelector("video") as HTMLVideoElement | null;
    if (!v) return;
    if (tabHidden || usePoster) {
      try { v.pause(); } catch { /* noop */ }
    } else {
      try { void v.play(); } catch { /* noop */ }
    }
  }, [tabHidden, usePoster]);

  useEffect(() => {
    if (usePoster || isReducedMotion() || isCoarsePointer()) return;
    let cx = 0.5, cy = 0.35, raf = 0;
    const onMove = (e: PointerEvent) => {
      cursor.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("pointermove", onMove);
    const frame = () => {
      cx += (cursor.current.x - cx) * 0.06;
      cy += (cursor.current.y - cy) * 0.06;
      const dx = (cx - 0.5) * 2;
      const dy = (cy - 0.5) * 2;
      if (earthRef.current) {
        earthRef.current.style.transform =
          `translate(-50%, -50%) translate(${dx * 8}px, ${dy * 6}px)`;
      }
      if (glowRef.current) {
        glowRef.current.style.transform =
          `translate(-50%, -50%) translate(${dx * 5}px, ${dy * 4}px)`;
      }
      if (starsRef.current) {
        starsRef.current.style.transform =
          `translate(${dx * 3}px, ${dy * 2}px)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [usePoster]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Layer -3: pure black base (prevents white flash) */}
      <div className="absolute inset-0 bg-void" />

      {/* Layer -2: dark navy radial gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(10,20,48,0.55), rgba(5,9,20,0) 70%)",
        }}
      />

      {/* Layer -2: Earth image / video */}
      <div
        ref={earthRef}
        className="earth-float absolute left-1/2 top-[58%] h-[140vw] w-[140vw] max-h-[1200px] max-w-[1200px] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        {usePoster ? (
          <img
            src={EARTH_POSTER}
            alt=""
            className="h-full w-full rounded-full object-cover"
            style={{ filter: "brightness(0.85) contrast(1.05)" }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <video
            className="h-full w-full rounded-full object-cover"
            style={{ filter: "brightness(0.85) contrast(1.05)" }}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            poster={EARTH_POSTER}
            src={CINEMA_VIDEO}
            onError={() => setUsePoster(true)}
          />
        )}
      </div>

      {/* Layer -1: atmospheric blue glow around Earth */}
      <div
        ref={glowRef}
        className="atmosphere-glow absolute left-1/2 top-[58%] h-[150vw] w-[150vw] max-h-[1300px] max-w-[1300px] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(47,123,255,0.18) 0%, rgba(34,211,238,0.08) 35%, transparent 65%)",
          filter: "blur(8px)",
        }}
      />

      {/* Layer -1: secondary soft glow */}
      <div
        className="absolute left-1/2 top-[58%] h-[130vw] w-[130vw] max-h-[1100px] max-w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 50%)",
          filter: "blur(20px)",
        }}
      />

      {/* Layer -1: star field */}
      <div ref={starsRef} className="stars-layer absolute inset-0 will-change-transform">
        <div className="stars-slow" />
        <div className="stars-fast" />
      </div>

      {/* Layer -1: cinematic vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 120% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Layer -1: top-to-bottom readability gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,9,20,0.55) 0%, rgba(5,9,20,0.15) 30%, rgba(5,9,20,0.25) 65%, rgba(5,9,20,0.7) 100%)",
        }}
      />

      {/* Layer -1: subtle film grain */}
      <div className="grain absolute inset-0" aria-hidden />
    </div>
  );
}
