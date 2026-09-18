// Isolates WHERE the frame cost lives: animated canvas vs. the site's CSS
// glass/backdrop-filter, measured in the same headless Chrome session.
//
//   node scripts/bench_bg.mjs
//
// Four configurations, each warmed up then sampled twice:
//   canvas + glass   normal          -> existing page + animated background
//   canvas, no blur  backdrop-filter disabled -> isolates the blur cost
//   no canvas, no blur  -> floor
//   no canvas + glass   -> cost of the existing page alone
//
// Headless Chrome with --disable-gpu uses a SOFTWARE rasteriser, so these
// numbers are a worst case; the RATIOS are what matter.

import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PORT = 9226;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); }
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
      }
    };
    return c;
  }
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
  close() { try { this.ws.close(); } catch { /* closed */ } }
}

async function evalJs(cdp, expression) {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
    expression, awaitPromise: true, returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || "evaluate failed");
  return result.value;
}

async function launch() {
  const profile = mkdtempSync(path.join(tmpdir(), "ts-bench-"));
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
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) return proc; } catch { /* not up */ }
    await wait(250);
  }
  throw new Error("DevTools endpoint did not come up");
}

async function attach() {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page?.webSocketDebuggerUrl) return CDP.connect(page.webSocketDebuggerUrl);
    await wait(250);
  }
  throw new Error("no page target");
}
// Frame count delivered in `ms` — the coarse view.
const sampleFrames = (cdp, ms = 2000) => evalJs(cdp, `new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const tick = () => { n++; if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else res(n); };
  requestAnimationFrame(tick);
})`);

// Main-thread cost, straight from the browser: cumulative counters we delta
// over a fixed window. This is the honest number — a software rasteriser can
// leave the GPU/render side slow while the JS side is cheap, and vice versa.
const counters = async (cdp) => {
  const { metrics } = await cdp.send("Performance.getMetrics");
  const out = {};
  for (const m of metrics) out[m.name] = m.value;
  return out;
};
const WORK = ["ScriptDuration", "TaskDuration", "LayoutDuration", "RecalcStyleDuration"];

const SET = {
  canvasHidden: "(()=>{const c=document.querySelector('canvas');if(c)c.style.display='none';return !!c;})()",
  canvasShown: "(()=>{const c=document.querySelector('canvas');if(c)c.style.display='';return !!c;})()",
  blurOff: "(()=>{let s=document.getElementById('__noblur');if(!s){s=document.createElement('style');s.id='__noblur';s.textContent='*{backdrop-filter:none !important;-webkit-backdrop-filter:none !important;}';document.head.appendChild(s);}return true;})()",
  blurOn: "(()=>{const s=document.getElementById('__noblur');if(s)s.remove();return true;})()",
};

async function measure(cdp, label, setup, reps = 2) {
  for (const expr of setup) await evalJs(cdp, expr);
  await wait(700); // let the change settle
  const best = {};
  for (const k of WORK) best[k] = Number.POSITIVE_INFINITY;
  let fpsBest = 0;
  // Two windows, keep the cheapest: the first window still carries warm-up
  // (JIT, font/paint caches) and would otherwise poison the comparison.
  for (let r = 0; r < reps; r++) {
    const a = await counters(cdp);
    const t0 = Date.now();
    await wait(3000);
    const b = await counters(cdp);
    const secs = Math.max(0.001, (Date.now() - t0) / 1000);
    for (const k of WORK) best[k] = Math.min(best[k], ((b[k] - a[k]) / secs) * 1000);
    fpsBest = Math.max(fpsBest, (await sampleFrames(cdp, 1200)) / 1.2);
  }
  console.log(
    `  ${label.padEnd(32)} JS ${best.ScriptDuration.toFixed(0).padStart(4)} ms/s   ` +
    `task ${best.TaskDuration.toFixed(0).padStart(4)} ms/s   (~${fpsBest.toFixed(0)} fps)`
  );
  return best;
}

(async () => {
  const proc = await launch();
  const cdp = await attach();
  try {
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Performance.enable");
    await cdp.send("Page.navigate", { url: BASE + "/" });
    for (let i = 0; i < 100; i++) {
      await wait(200);
      try { if (await evalJs(cdp, "document.readyState === 'complete'")) break; } catch { /* navigating */ }
    }
    await wait(2500); // warm up: sprite caches, fonts, first paint

    console.log("");
    console.log("== WHAT DOES THE BACKGROUND ACTUALLY COST? (main-thread ms per second) ==");
    const canvasOn = await measure(cdp, "canvas + glass blur (live site)", [SET.canvasShown, SET.blurOn]);
    const canvasNoBlur = await measure(cdp, "canvas, blur off", [SET.canvasShown, SET.blurOff]);
    const baseNoBlur = await measure(cdp, "no canvas, blur off", [SET.canvasHidden, SET.blurOff]);
    const baseBlur = await measure(cdp, "no canvas, glass blur only", [SET.canvasHidden, SET.blurOn]);

    const d = (a, b) => (b - a >= 0 ? "+" : "") + (b - a).toFixed(0);
    const pct = (part, whole) => (whole > 0 ? ((part / whole) * 100).toFixed(0) + "%" : "n/a");
    console.log("");
    console.log(`  animated canvas, JS cost            : ${d(baseNoBlur.ScriptDuration, canvasNoBlur.ScriptDuration)} ms/s of main-thread JS`);
    console.log(`  animated canvas as share of the page: ${pct(canvasNoBlur.ScriptDuration - baseNoBlur.ScriptDuration, canvasOn.TaskDuration)}`);
    console.log(`  remove the canvas entirely (blur on) : ${baseBlur.ScriptDuration.toFixed(0)} ms/s JS, ${baseBlur.TaskDuration.toFixed(0)} ms/s task`);
    console.log(`  the live page with everything on     : ${canvasOn.ScriptDuration.toFixed(0)} ms/s JS, ${canvasOn.TaskDuration.toFixed(0)} ms/s task`);
    console.log("");
    console.log("  => headless software rasteriser; GPU browsers paint far cheaper.");
  } finally {
    cdp.close();
    try { proc.kill(); } catch { /* gone */ }
  }
  process.exit(0);
})().catch((e) => { console.error("BENCH FAILED:", e.message); process.exit(1); });