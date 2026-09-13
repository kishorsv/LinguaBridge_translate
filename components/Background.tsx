"use client";
import { useEffect, useRef } from "react";

export default function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, raf = 0;
    const mobile = window.innerWidth < 768;
    const N = mobile ? 28 : 70;
    const pts = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0009, vy: (Math.random() - .5) * .0009 }));
    let mx = .5, my = .3;
    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth; my = e.clientY / window.innerHeight; };
    window.addEventListener("pointermove", onMove);
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(mx * w, my * h, 0, mx * w, my * h, Math.max(w, h) * .6);
      g.addColorStop(0, "rgba(47,123,255,.14)"); g.addColorStop(1, "rgba(5,9,20,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        const x = p.x * w, y = p.y * h;
        ctx.beginPath(); ctx.arc(x, y, mobile ? 1.2 : 1.8, 0, 7);
        ctx.fillStyle = "rgba(120,180,255,.7)"; ctx.fill();
      }
      ctx.strokeStyle = "rgba(80,140,255,.10)";
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const dx = (pts[i].x - pts[j].x) * w, dy = (pts[i].y - pts[j].y) * h;
        if (dx * dx + dy * dy < 150 * 150) { ctx.beginPath(); ctx.moveTo(pts[i].x * w, pts[i].y * h); ctx.lineTo(pts[j].x * w, pts[j].y * h); ctx.stroke(); }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-b from-void via-navy to-void" />
      <div className="grid-bg absolute inset-0" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-80" />
      <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-electric/20 blur-[120px]" />
    </div>
  );
}
