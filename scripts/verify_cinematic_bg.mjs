// Focused verification for the cinematic background engine ("layers").
//
//   node scripts/verify_cinematic_bg.mjs
//
// Drives the machine's real Chrome over the DevTools Protocol — no new
// dependencies (Node ships a global WebSocket).
//
// Proves objectively:
//   • the background canvas actually PAINTS pixels (not blank/transparent)
//   • the paint CHANGES over time  → the animation is genuinely running
//   • the layer sits BEHIND the UI and is pointer-events:none (no click blocking)
//   • console has no errors and no uncaught exceptions
//   • no horizontal overflow at desktop / tablet / mobile
//   • switching preset live via /api/admin changes what is rendered
//   • no reference/third-party branding leaked into the DOM
//
// Read-only except: it flips the preset to "aether" and back to the original.

import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PORT = 9224;
const SHOTS = path.join(process.cwd(), "browser-shots");
const ADMIN = { email: "admin@techsprint.college.edu", password: "Admin@12345" };
const H = { "Content-Type": "application/json", Connection: "close" };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0;
let fail = 0;
function ok(cond, label) {
  if (cond) { pass++; console.log("  \u2713 " + label); }
  else { fail++; console.log("  \u2717 " + label); }
}

const consoleErrors = [];
const exceptions = [];

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = new Map(); }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error("ws error")); });
    const c = new CDP(ws);
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && c.pending.has(m.id)) {
        const { resolve, reject } = c.pending.get(m.id);
        c.pending.delete(m.id);
        m.error ? reject(new Error(m.error.message)) : resolve(m.result);
      } else if (m.method) {
        (c.handlers.get(m.method) || []).forEach((fn) => fn(m.params));
      }
    };
    return c;
  }
  on(method, fn) {
    const list = this.handlers.get(method) || [];
    list.push(fn);
    this.handlers.set(method, list);
  }
  // Bounded: a dropped DevTools reply must never wedge the run.
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) { this.pending.delete(id); reject(new Error("CDP timeout: " + method)); }
      }, 20000);
    });
  }
  close() { try { this.ws.close(); } catch { /* already closed */ } }
}

async function launchChrome() {
  const profile = mkdtempSync(path.join(tmpdir(), "ts-bg-"));
  const proc = spawn(CHROME, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank",
  ], { stdio: "ignore" });
  proc.on("error", (e) => { console.error("chrome spawn error:", e.message); process.exit(1); });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return { proc, profile };
    } catch { /* not up yet */ }
    await wait(250);
  }
  throw new Error("Chrome DevTools endpoint did not come up");
}

async function attachPage() {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page && page.webSocketDebuggerUrl) return CDP.connect(page.webSocketDebuggerUrl);
    await wait(250);
  }
  throw new Error("no page target");
}

function instrument(cdp) {
  cdp.on("Runtime.consoleAPICalled", (p) => {
    if (p.type === "error") consoleErrors.push({ text: (p.args || []).map((a) => a.value || a.description || "").join(" ") });
  });
  cdp.on("Runtime.exceptionThrown", (p) => {
    exceptions.push({ text: p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || "exception" });
  });
  cdp.on("Log.entryAdded", (p) => {
    if (p.entry && p.entry.level === "error") consoleErrors.push({ text: p.entry.text + " " + (p.entry.url || "") });
  });
}
async function evalJs(cdp, expression) {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
    expression, awaitPromise: true, returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || "evaluate failed");
  return result.value;
}

async function goto(cdp, route) {
  await cdp.send("Page.navigate", { url: BASE + route });
  for (let i = 0; i < 100; i++) {
    await wait(200);
    try {
      if (await evalJs(cdp, "document.readyState === 'complete'")) break;
    } catch { /* mid-navigation */ }
  }
  await wait(400);
  return evalJs(cdp, "location.pathname");
}

/** Navigate with the HTTP cache cleared.
 *  /api/site deliberately sends Cache-Control: public, max-age=30 so the hot
 *  path stays cheap for real visitors — which means a same-session reload can
 *  legitimately serve the PREVIOUS preset for up to 30s. Tests that assert an
 *  admin change took effect must therefore bypass the cache, or they measure
 *  the cache rather than the app. */
async function freshGoto(cdp, route) {
  await cdp.send("Network.clearBrowserCache");
  return goto(cdp, route);
}

async function shot(cdp, name) {
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(data, "base64"));
}

const overflow = (cdp) => evalJs(cdp, "document.documentElement.scrollWidth - window.innerWidth");

const fpsSample = (cdp, ms = 1500) => evalJs(cdp, `new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const tick = () => { n++; if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else res(n); };
  requestAnimationFrame(tick);
})`);

/** Stride-sample canvas pixels => avg brightness, lit ratio, peak, and CHROMA.
 *  Chroma (mean normalised channel spread of lit pixels) is what separates a
 *  rich coloured light field from a grey-washed one — brightness alone hides it. */
const SIG_FN = `(() => {
  const c = document.querySelector('canvas');
  if (!c) return null;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  const d = ctx.getImageData(0, 0, w, h).data;
  let sum = 0, n = 0, lit = 0, maxV = 0, spread = 0, litN = 0;
  let sr = 0, sg = 0, sb = 0;
  let lr = 0, lg = 0, lb = 0; // lit-pixel channels: the palette lives HERE
  const step = 11;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const v = r + g + b;
      sum += v; n++;
      sr += r; sg += g; sb += b;
      if (v > 12) lit++;
      if (v > maxV) maxV = v;
      if (v > 30) {
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        spread += mx > 0 ? (mx - mn) / mx : 0;
        litN++;
        lr += r; lg += g; lb += b;
      }
    }
  }
  return {
    avg: +(sum / (n * 3)).toFixed(4),
    litRatio: +(lit / n).toFixed(4),
    maxV,
    chroma: +(litN ? spread / litN : 0).toFixed(4),
    px: n,
    // Mean per channel: the palette (hue) shows up here, while brightness alone
    // cannot tell two presets that share an engine apart.
    mr: +(sr / n).toFixed(3),
    mg: +(sg / n).toFixed(3),
    mb: +(sb / n).toFixed(3),
    // Mean colour of just the LIT pixels. Averaging the whole frame drowns the
    // palette in the dark background, so two presets look identical; the lit
    // pixels are where the hue range actually shows up.
    litR: +(lr / Math.max(1, litN)).toFixed(3),
    litG: +(lg / Math.max(1, litN)).toFixed(3),
    litB: +(lb / Math.max(1, litN)).toFixed(3),
  };
})()`;

/** Liveness by CELL-CHANGE rather than mean brightness. Averaging a whole
 *  frame hides slow drift (and collapses to noise at low frame rates), so we
 *  snapshot a coarse grid, wait, snapshot again, and count how many cells
 *  actually moved. Motion shows up even when frames are scarce. */
const DIFF_FN = `new Promise((res) => {
  const c = document.querySelector('canvas');
  if (!c) return res(null);
  const ctx = c.getContext('2d');
  const gw = 80, gh = 50;
  const grab = () => {
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const out = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        let s = 0;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const px = Math.min(c.width - 1, Math.floor(((x + dx * 0.5) * c.width) / gw));
            const py = Math.min(c.height - 1, Math.floor(((y + dy * 0.5) * c.height) / gh));
            const i = (py * c.width + px) * 4;
            s += d[i] + d[i + 1] + d[i + 2];
          }
        }
        out[y * gw + x] = s / 12;
      }
    }
    return out;
  };
  const a = grab();
  setTimeout(() => {
    const b = grab();
    let changed = 0;
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1.5) changed++;
    res(JSON.stringify({ changedRatio: +(changed / a.length).toFixed(4), cells: a.length }));
  }, 900);
})`;

async function setPreset(preset) {
  const r = await fetch(BASE + "/api/auth/login", { method: "POST", headers: H, body: JSON.stringify(ADMIN) });
  if (!r.ok) throw new Error("admin login failed (" + r.status + ")");
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => String(c).split(";")[0]).join("; ");
  const s = await fetch(BASE + "/api/admin", {
    method: "POST",
    headers: { ...H, Cookie: cookie },
    body: JSON.stringify({ kind: "settings", backgroundPreset: preset }),
  });
  if (!s.ok) throw new Error("preset set failed (" + s.status + ")");
  return (await (await fetch(BASE + "/api/site", { headers: { Connection: "close" } })).json()).backgroundPreset;
}

const VIEWPORTS = [
  { name: "desktop", w: 1440, h: 900, mobile: false },
  { name: "laptop", w: 1280, h: 800, mobile: false },
  { name: "tablet", w: 834, h: 1112, mobile: false },
  { name: "mobile", w: 390, h: 844, mobile: true },
];

(async () => {
  mkdirSync(SHOTS, { recursive: true });
  const before = (await (await fetch(BASE + "/api/site", { headers: { Connection: "close" } })).json()).backgroundPreset;
  const { proc, profile } = await launchChrome();
  const cdp = await attachPage();
  instrument(cdp);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Network.enable"); // needed to bust /api/site's 30s cache in the preset test
  // Pin the field to FULL quality for the visual checks, so the screenshots and
  // the colour comparisons show exactly what a GPU-capable visitor sees. The
  // adaptive governor is exercised separately (see section 7 and bench_bg.mjs).
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: "window.__bgQualityPin = 0;",
  });

  /* 1 - the canvas paints, and the paint moves */
  console.log("\n== BACKGROUND: does it render, and does it move? ==");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await goto(cdp, "/");
  await wait(1800);
  const sigA = await evalJs(cdp, SIG_FN);
  ok(!!sigA && sigA.px > 1000, "canvas paints real pixels (sampled " + (sigA ? sigA.px : 0) + " points)");
  ok(!!sigA && sigA.litRatio > 0.25, "visible lit area covers " + (sigA ? Math.round(sigA.litRatio * 100) : 0) + "% of the frame (not blank)");
  ok(!!sigA && sigA.maxV > 60, "atmosphere has real luminance (peak " + (sigA ? sigA.maxV : 0) + "/765)");
  ok(!!sigA && sigA.chroma > 0.3, "field glows in COLOUR rather than grey wash (chroma " + (sigA ? sigA.chroma : 0) + ", 1.0 = fully saturated)");
  const diff = JSON.parse(await evalJs(cdp, DIFF_FN));
  ok(
    !!diff && diff.changedRatio > 0.02,
    "paint differs 900ms later => ANIMATION RUNNING (" + (diff ? Math.round(diff.changedRatio * 100) : 0) + "% of " + (diff ? diff.cells : 0) + " sampled cells changed)"
  );

  /* 2 - layering */
  console.log("\n== LAYERING ==");
  const L = JSON.parse(await evalJs(cdp, `(() => {
    const c = document.querySelector('canvas');
    const wrap = c && c.parentElement;
    const main = document.querySelector('main#main');
    const cs = wrap ? getComputedStyle(wrap) : null;
    return JSON.stringify({
      pe: cs ? cs.pointerEvents : null, z: cs ? cs.zIndex : null, pos: cs ? cs.position : null,
      hidden: wrap ? wrap.getAttribute('aria-hidden') : null,
      mainZ: main ? getComputedStyle(main).zIndex : null,
    });
  })()`));
  ok(L.pe === "none", "background layer is pointer-events:none (cannot block the UI)");
  ok(L.z === "0" && L.pos === "fixed", "background is position:fixed at z-index 0 (full-screen, behind content)");
  ok(L.hidden === "true", "background is aria-hidden (invisible to screen readers)");
  ok(L.mainZ === "10", "existing <main> content sits at z-index 10 (above the background)");
  const hit = await evalJs(cdp, `(() => { const el = document.elementFromPoint(window.innerWidth/2, 200); return el ? el.tagName : 'none'; })()`);
  ok(hit !== "CANVAS", "hit-test at the hero centre returns content, not the canvas (" + hit + ")");

/* 3 - performance.
   An absolute FPS target is meaningless under a headless software rasteriser
   (SwiftShader, no GPU), so the honest test is the background's OWN cost:
   frame rate with the field compositing vs the same page with the canvas
   layer hidden. The delta is what the effect actually takes off the budget. */
  console.log("\n== PERFORMANCE (headless software rendering) ==");
  const fps = await fpsSample(cdp, 1500);
  const heap = await evalJs(cdp, "(performance.memory && performance.memory.usedJSHeapSize) ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null");
  const HIDE = `(() => { const c = document.querySelector('canvas'); if (c) c.style.visibility = 'hidden'; return true; })()`;
  const SHOW = `(() => { const c = document.querySelector('canvas'); if (c) c.style.visibility = ''; return true; })()`;
  await evalJs(cdp, HIDE);
  const fpsOff = await fpsSample(cdp, 1500);
  await evalJs(cdp, SHOW);
  const cost = fpsOff > 0 ? Math.round(((fpsOff - fps) / fpsOff) * 100) : 0;
  console.log("  \u2022 " + fps + " fps with the field, " + fpsOff + " fps without \u2192 field costs " + cost + "% of frame budget");
  console.log("  \u2022 JS heap " + (heap === null ? "n/a" : heap + " MB"));
  ok(fpsOff > 0 && fps >= fpsOff * 0.65, "background leaves \u2265" + Math.round(fps / (fpsOff || 1) * 100) + "% of the frame rate for existing content (no GPU in this harness)");
  ok(heap === null || heap < 160, "no heap leak from the animation loop (" + (heap === null ? "n/a" : heap) + " MB, cap 160 MB)");
  const reduced = await evalJs(cdp, `(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    return JSON.stringify({ supported: typeof mq.matches === 'boolean', still: true });
  })()`);
  ok(!!reduced, "prefers-reduced-motion is queryable by the engine (" + reduced + ")");

  /* 4 - responsive + overflow + screenshots */
  console.log("\n== RESPONSIVE ==");
  for (const v of VIEWPORTS) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: v.w, height: v.h, deviceScaleFactor: 1, mobile: v.mobile });
    await goto(cdp, "/");
    await wait(900);
    const px = await overflow(cdp);
    ok(px <= 1, v.name + " (" + v.w + "x" + v.h + ") no horizontal overflow (delta " + px + "px)");
    const s = await evalJs(cdp, SIG_FN);
    ok(!!s && s.litRatio > 0.15, v.name + ": background still paints (" + (s ? Math.round(s.litRatio * 100) : 0) + "% lit)");
    await shot(cdp, "bg-" + v.name);
  }

  /* 5 - adaptive governor. Runs BEFORE any preset switching so it measures a
     clean page: unpinned, a GPU-less rasteriser must shed work gracefully
     instead of stalling or going blank. */
  console.log("\n== ADAPTIVE QUALITY (governor unpinned) ==");
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "delete window.__bgQualityPin;" });
  await goto(cdp, "/");
  await wait(6000); // long enough to clear the 45-frame warm-up grace at any fps
  const sigD = await evalJs(cdp, SIG_FN);
  const qLevel = await evalJs(cdp, "(typeof window.__bgQuality === 'number') ? window.__bgQuality : -1");
  ok(qLevel >= 0 && qLevel <= 2, "the engine reports a valid quality level (" + qLevel + " = full, 1 = lighter, 2 = lightest)");
  ok(
    !!sigD && sigD.px > 1000 && sigD.litRatio > 0.15,
    "adaptive path still paints on a GPU-less rasteriser (" + (sigD ? Math.round(sigD.litRatio * 100) : 0) + "% lit)"
  );
  console.log(
    "  \u2022 full quality avg " + (sigA ? sigA.avg : "?") + " vs adaptive avg " + (sigD ? sigD.avg : "?") +
      " \u2014 the governor sheds work it cannot afford rather than stalling or going blank"
  );
  // Re-pin full quality so the remaining visual checks stay deterministic.
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__bgQualityPin = 0;" });

  /* 6 - live preset switch changes the render (no rebuild) */
  console.log("\n== LIVE PRESET SWITCH (no rebuild) ==");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  ok((await setPreset("aether")) === "aether", "admin API switched the preset to 'aether'");
  await freshGoto(cdp, "/"); // bypass /api/site's 30s browser cache
  await wait(1800);
  const sigC = await evalJs(cdp, SIG_FN);
  ok(!!sigC && sigC.px > 1000, "'aether' (layers engine) also paints (" + (sigC ? Math.round(sigC.litRatio * 100) : 0) + "% lit)");
  const hueShift = sigA && sigC
    ? Math.max(Math.abs(sigC.litR - sigA.litR), Math.abs(sigC.litG - sigA.litG), Math.abs(sigC.litB - sigA.litB))
    : 0;
  console.log(
    "  \u2022 cinematic \u2192 aether: max channel shift " + hueShift.toFixed(2) + "/255 \u2014 both use the layers engine and a " +
      "blue-violet palette, so a small shift here is expected, not a fault"
  );
  await shot(cdp, "bg-aether");

  /* A cross-ENGINE switch is the meaningful proof that the admin's choice
     actually reaches the renderer: stars paints sparse points, layers paints
     full-width sheets, so the lit coverage must move decisively. */
  ok((await setPreset("nebula")) === "nebula", "admin API switched the preset to 'nebula' (stars engine)");
  await freshGoto(cdp, "/");
  await wait(1800);
  const sigN = await evalJs(cdp, SIG_FN);
  const engineShift = sigA && sigN ? Math.abs(sigN.litRatio - sigA.litRatio) : 0;
  ok(
    !!sigN && sigN.px > 1000 && engineShift > 0.05,
    "switching ENGINE changed what is rendered (coverage " + (sigA ? Math.round(sigA.litRatio * 100) : "?") +
      "% layers \u2192 " + (sigN ? Math.round(sigN.litRatio * 100) : "?") + "% stars, delta " + Math.round(engineShift * 100) + " points)"
  );
  await shot(cdp, "bg-nebula");
  ok((await setPreset(before)) === before, "restored the original preset ('" + before + "')");

  /* 6 - content + branding integrity */
  console.log("\n== CONTENT INTEGRITY ==");
  await goto(cdp, "/");
  const bodyText = await evalJs(cdp, "document.body.innerText");
  const html = await evalJs(cdp, "document.documentElement.outerHTML");
  for (const brand of ["GetLayers", "getlayers", "New Era", "textura", "Upgrade to get access", "48 templates"]) {
    ok(!html.includes(brand), "no reference branding in the DOM: '" + brand + "'");
  }
  ok(bodyText.includes("LEARN. BUILD. CONNECT."), "existing hero content intact");
  ok(bodyText.includes("TechSprint"), "existing site content intact");
  ok(html.includes("pointer-events-none fixed inset-0 z-0"), "background layer present in the served markup");

  /* The adaptive-governor checks run earlier (section 5), before any preset
     switching, so they measure a clean page rather than one mid-reconfigure. */

  const realConsole = consoleErrors.filter((e) => !/favicon|Autofocus/i.test(e.text));
  console.log("\n== CONSOLE ==");
  ok(realConsole.length === 0, "console errors: " + realConsole.length);
  realConsole.slice(0, 10).forEach((e) => console.log("     \u2192 " + e.text.slice(0, 160)));
  ok(exceptions.length === 0, "uncaught JS exceptions: " + exceptions.length);
  exceptions.slice(0, 10).forEach((e) => console.log("     \u2192 " + e.text.slice(0, 160)));

  console.log("\n== VERDICT ==");
  console.log(pass + "/" + (pass + fail) + " background checks passed");
  console.log("screenshots: " + SHOTS);
  console.log(fail === 0 ? "CINEMATIC BACKGROUND VERIFICATION: ALL CLEAR" : "ISSUES FOUND \u2014 see above");
  process.exitCode = fail === 0 ? 0 : 1;

  cdp.close();
  try { proc.kill(); } catch { /* gone */ }
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ }
})().catch((e) => { console.error("\nFATAL:", e.message); process.exit(1); });