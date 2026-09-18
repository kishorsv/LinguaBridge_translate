"use client";
import { useEffect, useRef, useState } from "react";
import { BG_PRESETS, resolvePreset, resolveStyle } from "@/lib/bg-presets";

/**
 * IntelligenceBackground v2 — "intelligence layer" environment.
 * Signature look: neural mesh + traveling signal pulses + falling data
 * streams + atmosphere (aura orbs, beam sweep, grid, vignette, grain).
 *
 * Performance: DPR capped 1.5, reduced counts on mobile, rAF pauses when the
 * tab is hidden, static single frame under prefers-reduced-motion.
 */
/** Only allow http(s) or root-relative asset URLs — never script/data payloads. */
function safeMediaUrl(raw?: string | null): string {
  if (!raw) return "";
  const url = String(raw).trim();
  if (!url) return "";
  return /^(https?:\/\/|\/)/i.test(url) ? url : "";
}

export default function IntelligenceBackground({
  src,
  type,
  preset,
}: {
  src?: string | null;
  type?: string | null;
  preset?: string | null;
} = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Live admin settings (Admin → Site Settings); props / env var act as fallbacks.
  const [remote, setRemote] = useState<{ url: string; type: string; preset: string; style: string }>({
    url: "",
    type: "",
    preset: "",
    style: "",
  });

  useEffect(() => {
    let alive = true;
    fetch("/api/site")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (!alive || !s) return;
        setRemote({
          url: safeMediaUrl(s.backgroundUrl),
          type: String(s.backgroundType || ""),
          preset: String(s.backgroundPreset || ""),
          style: String(s.backgroundStyle || ""),
        });
      })
      .catch(() => {
        /* keep the built-in animated background on any failure */
      });
    return () => {
      alive = false;
    };
  }, []);

  const media = remote.url || safeMediaUrl(src) || safeMediaUrl(process.env.NEXT_PUBLIC_BG_URL);
  const hint = String(remote.type || type || process.env.NEXT_PUBLIC_BG_TYPE || "").toLowerCase();
  const isVideo = hint === "video" || (!!media && /\.(mp4|webm|ogv|mov)(\?|#|$)/i.test(media));
  const presetKey = resolvePreset(remote.preset || preset || process.env.NEXT_PUBLIC_BG_PRESET);
  const pal = BG_PRESETS[presetKey];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const mobile = window.innerWidth < 768;
    const LINK = mobile ? 130 : 175;

    // ── Adaptive quality governor ──────────────────────────────────────────
    // Premium must not mean "asks a weak GPU for more than it has". We watch the
    // true frame interval and step the field's density down — and back up — with
    // hysteresis, so a fast machine always renders full quality while a software
    // rasteriser sheds work instead of dropping frames. Levels only thin out how
    // many sheets exist; their far→near order is preserved, so the 2.5D parallax
    // reads identically at every level.
    let q = 0;      // 0 = full, 1 = lighter, 2 = lightest
    let lastT = 0;
    let ema = 16.7; // moving average of the frame interval (ms)
    let cooldown = 0;
    let frames = 0; // grace counter: hydration jank must not be mistaken for a weak GPU
    let lastQ = -1; // publishes the live level for QA (see __bgQuality below)
    // Diagnostic pin: lets QA render a fixed quality level (window.__bgQualityPin).
    // Inert unless explicitly set, so normal visitors always get adaptive quality.
    const pinRaw = (window as Window & { __bgQualityPin?: number }).__bgQualityPin;
    const pin = typeof pinRaw === "number" && pinRaw >= 0 && pinRaw <= 2 ? Math.round(pinRaw) : null;

    interface Node { x: number; y: number; vx: number; vy: number; r: number; hue: number; }
    interface Pulse { a: number; b: number; t: number; sp: number; }

    const nodes: Node[] = Array.from({ length: mobile ? 34 : 64 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0003,
      vy: (Math.random() - 0.5) * 0.0003,
      r: 0.8 + Math.random() * 1.6,
      hue: pal.h1 + Math.random() * (pal.h2 - pal.h1),
    }));

    const pulses: Pulse[] = [];

    // Vertical data streams (falling light trails)
    const streams = Array.from({ length: mobile ? 10 : 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      v: 0.0006 + Math.random() * 0.0012,
      len: 0.06 + Math.random() * 0.12,
      lw: Math.random() < 0.3 ? 1.6 : 0.8,
      a: 0.1 + Math.random() * 0.16,
    }));

    const mouse = { x: -10, y: -10 };

    // ── Extra emitters for the non-mesh engines ──
    // Stars (constellation / nebula)
    const stars = Array.from({ length: mobile ? 42 : 72 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.35 + Math.random() * 0.65,
      tw: Math.random() * Math.PI * 2,
      sp: 0.012 + Math.random() * 0.03,
    }));
    // Aurora ribbons
    const bands = Array.from({ length: mobile ? 3 : 5 }, (_, i) => ({
      off: i * 0.19 - 0.14,
      wd: 0.1 + Math.random() * 0.09,
      sp: 0.05 + Math.random() * 0.08,
      a: 0.1 + Math.random() * 0.12,
    }));
    let gridScroll = 0;

    // ── Volumetric light planes (cinematic 2.5D depth) ──
    // Each plane is a wide, soft-edged sheet of light living at its own depth:
    // it drifts on its own slow sine phases and shifts with the pointer in
    // proportion to that depth — which is what reads as parallax / real depth.
    const PLANES = mobile ? 5 : 9;
    const planes = Array.from({ length: PLANES }, (_, i) => {
      const t = PLANES > 1 ? i / (PLANES - 1) : 1; // 0 = far, 1 = near
      return {
        z: t,
        y: 0.12 + t * 0.74,
        amp: 0.016 + (1 - t) * 0.045,
        span: 0.09 + (1 - t) * 0.15,
        hue: pal.h1 + (pal.h2 - pal.h1) * t,
        a: 0.045 + (1 - Math.abs(t - 0.42) * 1.7) * 0.14,
        ph: i * 1.37,
        sp: 0.000035 + (1 - t) * 0.00007,
        dir: i % 2 === 0 ? 1 : -1,
      };
    });

    // Slow drifting motes — give the field scale and a depth reference.
    const motes = Array.from({ length: mobile ? 16 : 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random(),
      r: 0.5 + Math.random() * 1.5,
      sp: 0.00005 + Math.random() * 0.00014,
      tw: Math.random() * Math.PI * 2,
    }));

    // Pre-rasterised glow sprites (8 hue buckets). Building a radial gradient
    // per plane and per mote every frame was the engine's dominant cost — the
    // sprite is rasterised once and blitted, which is far cheaper at the same
    // visual quality. Keeps the frame budget clear for a smooth 60 FPS.
    const makeGlow = (hue: number) => {
      const s = 128;
      const c = document.createElement("canvas");
      c.width = s;
      c.height = s;
      const g2 = c.getContext("2d");
      if (!g2) return null;
      const rg = g2.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      // Deep, saturated stops: the planes composite additively ("lighter"), so
      // pale stops stack channel-wise into a grey wash. Keeping the chroma deep
      // makes overlapping sheets glow *coloured* instead of blowing out to white.
      rg.addColorStop(0, `hsla(${hue}, 97%, 57%, 1)`);
      rg.addColorStop(0.45, `hsla(${hue}, 96%, 52%, 0.3)`);
      rg.addColorStop(1, `hsla(${hue}, 96%, 48%, 0)`);
      g2.fillStyle = rg;
      g2.fillRect(0, 0, s, s);
      return c;
    };
    const GLOWS = 8;
    const glows = Array.from({ length: GLOWS }, (_, i) =>
      makeGlow(pal.h1 + ((pal.h2 - pal.h1) * i) / (GLOWS - 1))
    );
    const glowFor = (hue: number) => {
      const span = Math.max(1, pal.h2 - pal.h1);
      const i = Math.max(0, Math.min(GLOWS - 1, Math.round(((hue - pal.h1) / span) * (GLOWS - 1))));
      return glows[i];
    };

    // Eased pointer parallax so the field glides instead of snapping.
    let parX = 0;
    let parY = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // ── Data streams (behind the mesh) ──
    const drawStreams = () => {
      ctx.lineCap = "round";
      for (const s of streams) {
        s.y += s.v;
        if (s.y - s.len > 1.06) {
          s.y = -0.06 - Math.random() * 0.25;
          s.x = Math.random();
        }
        const x = s.x * w;
        const y0 = (s.y - s.len) * h;
        const y1 = s.y * h;
        const g = ctx.createLinearGradient(x, y0, x, y1);
        g.addColorStop(0, `rgba(${pal.accent},0)`);
        g.addColorStop(0.75, `rgba(${pal.accent},${s.a})`);
        g.addColorStop(1, `rgba(${pal.accent},0.55)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = s.lw;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
        ctx.stroke();
      }
    };

    // ── Neural mesh: links, signal pulses, nodes ──
    const drawMesh = () => {
      ctx.lineWidth = 0.7;
      const pairs: number[][] = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * w;
          const dy = (nodes[i].y - nodes[j].y) * h;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const a = (1 - Math.sqrt(d2) / LINK) * 0.22;
            ctx.strokeStyle = `rgba(${pal.accent},${a})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
            ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
            ctx.stroke();
            pairs.push([i, j]);
          }
        }
      }

      // ── Signal pulses traveling along links ──
      if (!reduce && pulses.length < (mobile ? 6 : 14) && pairs.length && Math.random() < 0.4) {
        const pair = pairs[(Math.random() * pairs.length) | 0];
        pulses.push({ a: pair[0], b: pair[1], t: 0, sp: 0.006 + Math.random() * 0.01 });
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.sp;
        if (p.t >= 1 || p.a >= nodes.length || p.b >= nodes.length) {
          pulses.splice(i, 1);
          continue;
        }
        const A = nodes[p.a];
        const B = nodes[p.b];
        const x = (A.x + (B.x - A.x) * p.t) * w;
        const y = (A.y + (B.y - A.y) * p.t) * h;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
        g.addColorStop(0, "rgba(235,252,255,0.9)");
        g.addColorStop(0.35, `rgba(${pal.accent},0.5)`);
        g.addColorStop(1, `rgba(${pal.accent},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(240,253,255,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── Nodes with soft halos ──
      for (const p of nodes) {
        p.x += p.vx;
        p.y += p.vy;
        const mx = (p.x - mouse.x) * w;
        const my = (p.y - mouse.y) * h;
        const m2 = mx * mx + my * my;
        if (m2 < 160 * 160 && m2 > 1e-6) {
          const d = Math.sqrt(m2);
          const f = ((160 - d) / 160) * 0.0007;
          p.x += (mx / d) * f;
          p.y += (my / d) * f;
        }
        if (p.x < -0.04 || p.x > 1.04) p.vx *= -1;
        if (p.y < -0.04 || p.y > 1.04) p.vy *= -1;
        if (p.r > 1.8) {
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r * 3.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 92%, 70%, 0.1)`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 92%, 72%, 0.75)`;
        ctx.fill();
      }
    };

    // ── Flowing topographic waves ──
    const drawWaves = (now: number) => {
      const layers = mobile ? 7 : 11;
      for (let l = 0; l < layers; l++) {
        const t = l / (layers - 1);
        const baseY = 0.2 + t * 0.68;
        const amp = (0.022 + t * 0.055) * (1 - t * 0.3);
        const a = 0.05 + (1 - Math.abs(t - 0.5) * 2) * 0.15;
        const hue = pal.h1 + (pal.h2 - pal.h1) * t;
        const wave = (x: number) =>
          baseY +
          Math.sin(x * 6.1 + t * 2.4 + now * 0.00021) * amp +
          Math.sin(x * 3.2 + t * 1.2 + now * 0.00012) * amp * 0.62 +
          Math.sin(x * 11.4 - t * 3.1 + now * 0.00033) * amp * 0.34;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const x = i / 48;
          if (i === 0) ctx.moveTo(x * w, wave(x) * h);
          else ctx.lineTo(x * w, wave(x) * h);
        }
        ctx.strokeStyle = `hsla(${hue}, 88%, 62%, ${a})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Soft light crest travelling along every third layer
        if (l % 3 === 0) {
          const x = 0.5 + 0.5 * Math.sin(now * 0.00017 + t * 2.2);
          const px = x * w;
          const py = wave(x) * h;
          const g = ctx.createRadialGradient(px, py, 0, px, py, 26);
          g.addColorStop(0, `rgba(${pal.accent},0.5)`);
          g.addColorStop(1, `rgba(${pal.accent},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, 26, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    // ── Aurora ribbons ──
    const drawAurora = (now: number) => {
      ctx.globalCompositeOperation = "lighter";
      const segs = mobile ? 10 : 16;
      for (const b of bands) {
        b.off += 0.00007;
        if (b.off > 1.4) b.off = -0.4;
        const cx = (b.off + 0.5 * Math.sin(now * 0.00006 + b.wd * 26)) * w;
        const half = b.wd * w;
        const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
        g.addColorStop(0, `rgba(${pal.accent},0)`);
        g.addColorStop(0.5, `rgba(${pal.accent},${b.a})`);
        g.addColorStop(1, `rgba(${pal.accent},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        const swayAt = (i: number) => Math.sin(now * 0.00026 + i * 0.6 + b.off * 8) * 0.055 * w;
        for (let i = 0; i <= segs; i++) {
          const y = (i / segs) * h;
          if (i === 0) ctx.moveTo(cx + swayAt(i) + half * 0.06, y);
          else ctx.lineTo(cx + swayAt(i) + half * 0.06, y);
        }
        for (let i = segs; i >= 0; i--) ctx.lineTo(cx + swayAt(i) - half * 0.06, (i / segs) * h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    // ── Perspective grid rushing to the horizon ──
    const drawGrid = () => {
      const horizon = h * 0.55;
      gridScroll += 0.0032;
      if (gridScroll >= 1) gridScroll -= 1;
      const vx = w / 2;

      // Converging vertical lines
      const cols = mobile ? 13 : 21;
      ctx.strokeStyle = `rgba(${pal.accent},0.2)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const xBottom = (-0.7 + (i / cols) * 2.4) * w;
        ctx.moveTo(vx + (xBottom - vx) * 0.045, horizon);
        ctx.lineTo(xBottom, h);
      }
      ctx.stroke();

      // Horizontals with perspective spacing, scrolling toward the viewer
      const rows = 14;
      for (let i = 0; i < rows; i++) {
        const t = (i + gridScroll) / rows;
        const y = horizon + Math.pow(t, 2.4) * (h - horizon);
        ctx.strokeStyle = `rgba(${pal.accent},${Math.min(1, t * 1.7) * 0.26})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Glowing horizon and vanishing point
      const hg = ctx.createLinearGradient(0, horizon - 26, 0, horizon + 26);
      hg.addColorStop(0, `rgba(${pal.accent},0)`);
      hg.addColorStop(0.5, `rgba(${pal.accent},0.22)`);
      hg.addColorStop(1, `rgba(${pal.accent},0)`);
      ctx.fillStyle = hg;
      ctx.fillRect(0, horizon - 26, w, 52);

      const rg = ctx.createRadialGradient(vx, horizon, 0, vx, horizon, w * 0.28);
      rg.addColorStop(0, `rgba(${pal.accent},0.34)`);
      rg.addColorStop(1, `rgba(${pal.accent},0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(vx, horizon, w * 0.28, 0, Math.PI * 2);
      ctx.fill();
    };

    // ── Drifting constellation stars ──
    const drawStars = () => {
      for (const s of stars) {
        s.x += s.sp * 0.00035;
        s.tw += 0.014 + s.sp * 0.4;
        if (s.x > 1.03) {
          s.x = -0.03;
          s.y = Math.random();
        }
      }

      // Links between neighbouring stars
      const LINK2 = 132;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = (stars[i].x - stars[j].x) * w;
          const dy = (stars[i].y - stars[j].y) * h;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK2 * LINK2) {
            const a = (1 - Math.sqrt(d2) / LINK2) * 0.15;
            ctx.strokeStyle = `rgba(${pal.accent},${a})`;
            ctx.beginPath();
            ctx.moveTo(stars[i].x * w, stars[i].y * h);
            ctx.lineTo(stars[j].x * w, stars[j].y * h);
            ctx.stroke();
          }
        }
      }

      // Star cores with twinkle and halo
      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(s.tw);
        const r = 0.6 + s.z * 1.4;
        const hue = pal.h1 + (pal.h2 - pal.h1) * (1 - s.z);
        const px = s.x * w;
        const py = s.y * h;
        if (s.z > 0.72 && q < 2) {
          const gs = glowFor(hue);
          if (gs) {
            ctx.globalAlpha = Math.min(0.5, 0.2 * tw);
            ctx.drawImage(gs, px - r * 7, py - r * 7, r * 14, r * 14);
            ctx.globalAlpha = 1;
          }
        }
        ctx.fillStyle = `hsla(${hue}, 88%, ${72 + tw * 16}%, ${0.45 + tw * 0.5})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // ── Volumetric layered light planes (cinematic 2.5D depth) ──
    const drawLayers = (now: number) => {
      if (!w || !h) return; // bloom radius derives from height — never divide by zero
      ctx.globalCompositeOperation = "lighter";
      const segs = q === 0 ? (mobile ? 14 : 20) : q === 1 ? 12 : 9;

      // Ease toward the pointer so parallax glides instead of snapping.
      const tx = (mouse.x < -1 ? 0.5 : mouse.x) - 0.5;
      const ty = (mouse.y < -1 ? 0.5 : mouse.y) - 0.5;
      parX += (tx - parX) * 0.04;
      parY += (ty - parY) * 0.04;

      // Depth-preserving thinning: drops whole sheets but keeps the far→near
      // spread, and shrinks the bloom blit — the dominant fill at every level.
      const step = q === 0 ? 1 : q === 1 ? 2 : 3;
      const bloomK = q === 0 ? 1 : q === 1 ? 0.85 : 0.68;
      for (let pi = 0; pi < planes.length; pi += step) {
        const pl = planes[pi];
        // Nearer planes swing further with the pointer: the core depth cue.
        const par = 0.014 + pl.z * 0.055;
        const cx = w * 0.5 - parX * par * w;
        const cy = pl.y * h + parY * par * h * 0.6;
        const thick = pl.span * h;
        const amp = pl.amp * h;
        const t0 = now * pl.sp * pl.dir + pl.ph;
        const breath = 1 + Math.sin(now * 0.00007 + pl.ph) * 0.05;

        // Multi-frequency undulation: organic motion that never reads as a loop.
        const wave = (xn: number) =>
          Math.sin(xn * 3.1 + t0) * amp * 0.6 +
          Math.sin(xn * 6.7 - t0 * 1.5) * amp * 0.28 +
          Math.sin(xn * 12.3 + t0 * 2.2) * amp * 0.12;

        // 1) Volumetric bloom — cached sprite blitted as an ellipse.
        const rx = w * (0.52 + pl.z * 0.26) * bloomK;
        const ry = thick * 1.15 * bloomK;
        const glow = glowFor(pl.hue);
        if (glow) {
          ctx.globalAlpha = Math.min(0.9, pl.a * 0.62 * breath);
          ctx.drawImage(glow, cx - rx, cy - ry, rx * 2, ry * 2);
          ctx.globalAlpha = 1;
        }

        // 2) The flowing sheet itself — a vertical gradient feathers both edges.
        const g = ctx.createLinearGradient(0, cy - thick, 0, cy + thick);
        g.addColorStop(0, `hsla(${pl.hue}, 96%, 47%, 0)`);
        g.addColorStop(0.5, `hsla(${pl.hue}, 98%, 54%, ${pl.a * breath})`);
        g.addColorStop(1, `hsla(${pl.hue}, 96%, 47%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const xn = i / segs;
          const y = cy + wave(xn) - thick * 0.5;
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(xn * w, y);
        }
        for (let i = segs; i >= 0; i--) {
          const xn = i / segs;
          ctx.lineTo(xn * w, cy + wave(xn) + thick * 0.5);
        }
        ctx.closePath();
        ctx.fill();

        // 3) Lit crest on the nearer sheets: a drifting hotspot that also
        //    reveals the horizontal half of the parallax.
        if (pl.z > 0.55) {
          ctx.strokeStyle = `hsla(${pl.hue}, 100%, 84%, ${0.06 + pl.z * 0.12})`;
          ctx.lineWidth = 0.8 + pl.z * 1.1;
          ctx.beginPath();
          for (let i = 0; i <= segs; i++) {
            const xn = i / segs;
            const y = cy + wave(xn);
            if (i === 0) ctx.moveTo(0, y);
            else ctx.lineTo(xn * w, y);
          }
          ctx.stroke();
        }
      }

      // Slow drifting motes — a scale cue and a second parallax layer.
      const mStep = q === 0 ? 1 : 2;
      for (let mi = 0; mi < motes.length; mi += mStep) {
        const m = motes[mi];
        m.y -= m.sp;
        m.tw += 0.012 + m.z * 0.02;
        if (m.y < -0.04) {
          m.y = 1.04;
          m.x = Math.random();
        }
        const tw = 0.5 + 0.5 * Math.sin(m.tw);
        const mpar = 0.02 + m.z * 0.06;
        const px = m.x * w - parX * mpar * w;
        const py = m.y * h - parY * mpar * h * 0.6;
        const hue = pal.h1 + (pal.h2 - pal.h1) * m.z;
        const r = m.r * (0.6 + m.z);
        if (m.z > 0.55) {
          const gs = glowFor(hue);
          if (gs) {
            ctx.globalAlpha = Math.min(0.5, 0.2 * tw);
            ctx.drawImage(gs, px - r * 4, py - r * 4, r * 8, r * 8);
            ctx.globalAlpha = 1;
          }
        }
        ctx.fillStyle = `hsla(${hue}, 96%, ${74 + tw * 18}%, ${0.3 + tw * 0.5})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    // ── Engine dispatch ──
    const draw = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, w, h);
      switch (pal.style) {
        case "layers":
          drawLayers(now);
          break;
        case "waves":
          drawWaves(now);
          break;
        case "aurora":
          drawAurora(now);
          drawStars();
          break;
        case "grid":
          drawGrid();
          break;
        case "stars":
          drawStars();
          break;
        default:
          drawStreams();
          drawMesh();
      }
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth;
      mouse.y = e.clientY / window.innerHeight;
    };

    const loop = () => {
      if (!running) return;
      const t = performance.now();
      if (lastT) {
        const dt = t - lastT;
        // Ignore the one huge interval after a tab wakes / a route transition.
        if (dt < 250) ema += (dt - ema) * 0.1;
        if (pin !== null) {
          q = pin;
        } else if (frames > 45) {
          // Let first-load work (hydration, fonts, images) settle before the
          // governor starts judging the device — otherwise a fast machine can
          // be wrongly thinned for its first second or two.
          if (cooldown > 0) cooldown--;
          else if (ema > 26 && q < 2) { q++; cooldown = 90; }
          else if (ema < 18 && q > 0) { q--; cooldown = 300; }
        }
      }
      lastT = t;
      frames++;
      if (lastQ !== q) {
        // Read-only diagnostic so tests/QA can assert which level is live.
        (window as Window & { __bgQuality?: number }).__bgQuality = q;
        lastQ = q;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };

    const onVis = () => {
      running = document.visibilityState === "visible";
      if (running) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    if (reduce) {
      draw(); // static single frame
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [pal]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04060e]">
      {/* Deep navy atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            `radial-gradient(ellipse 90% 65% at 50% -12%, rgba(${pal.orbs[0]},0.3), rgba(4,6,14,0) 62%), radial-gradient(ellipse 70% 55% at 88% 110%, rgba(${pal.orbs[2]},0.26), rgba(4,6,14,0) 65%)`,
        }}
      />

      {/* Optional custom background media (Admin → Site Settings, or NEXT_PUBLIC_BG_URL) */}
      {media && (
        <div aria-hidden className="absolute inset-0">
          {isVideo ? (
            <video
              className="h-full w-full object-cover opacity-60"
              src={media}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied remote asset, not a local static import
            <img
              className="h-full w-full object-cover opacity-60"
              src={media}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          {/* Keep text readable over any supplied media */}
          <div className="absolute inset-0 bg-[#04060e]/55" />
        </div>
      )}

      {/* Faint tech grid */}
      <div
        className={`grid-bg absolute inset-0 ${media ? "opacity-30" : ""}`}
        style={{ opacity: media ? 0.3 : pal.grid }}
      />

      {/* Drifting aura orbs */}
      <div
        className="orb absolute -left-48 top-[8%] h-[36rem] w-[36rem] rounded-full md:h-[42rem] md:w-[42rem]"
        style={{
          background: `radial-gradient(circle, rgba(${pal.orbs[0]},0.2), transparent 65%)`,
          animation: "orbA 30s ease-in-out infinite",
        }}
      />
      <div
        className="orb absolute -right-52 top-[34%] h-[32rem] w-[32rem] rounded-full md:h-[38rem] md:w-[38rem]"
        style={{
          background: `radial-gradient(circle, rgba(${pal.orbs[1]},0.15), transparent 65%)`,
          animation: "orbB 36s ease-in-out infinite",
        }}
      />
      <div
        className="orb absolute bottom-[-14%] left-[22%] h-[38rem] w-[38rem] rounded-full md:h-[44rem] md:w-[44rem]"
        style={{
          background: `radial-gradient(circle, rgba(${pal.orbs[2]},0.14), transparent 65%)`,
          animation: "orbA 42s ease-in-out infinite reverse",
        }}
      />

      {/* Slow light-beam sweep */}
      <div
        className="beam absolute inset-x-[-40%] top-[58%] h-px"
        style={{
          background:
            `linear-gradient(90deg, transparent 0%, rgba(${pal.accent},0.02) 20%, rgba(${pal.accent},0.32) 50%, rgba(${pal.accent},0.02) 80%, transparent 100%)`,
        }}
      />

      {/* Neural mesh + data streams canvas */}
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${media ? "opacity-40" : "opacity-75"}`} />

      {/* Readability scrim + vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 130% 115% at 50% 42%, rgba(4,6,14,0) 55%, rgba(3,5,12,0.6) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(4,6,14,0.34) 0%, rgba(4,6,14,0.08) 22%, rgba(4,6,14,0.18) 62%, rgba(4,6,14,0.62) 100%)",
        }}
      />

      {/* Film grain */}
      <div className="grain absolute inset-0" />
    </div>
  );
}
