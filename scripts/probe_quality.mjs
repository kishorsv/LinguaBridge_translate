// Samples window.__bgQuality and the live frame rate once a second, so the
// adaptive governor's behaviour is observable instead of inferred.
//
//   node scripts/probe_quality.mjs          # adaptive (unpinned)
//   PIN=0 node scripts/probe_quality.mjs    # pinned to a fixed level
//
// Read-only.

import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const PIN = process.env.PIN;
const PORT = 9228;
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

const PROBE = `new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const tick = () => {
    n++;
    if (performance.now() - t0 < 700) requestAnimationFrame(tick);
    else {
      const secs = (performance.now() - t0) / 1000;
      res(JSON.stringify({ q: window.__bgQuality, fps: +(n / secs).toFixed(1), pinned: window.__bgQualityPin }));
    }
  };
  requestAnimationFrame(tick);
})`;

(async () => {
  const profile = mkdtempSync(path.join(tmpdir(), "ts-probe-"));
  const proc = spawn(CHROME, [
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--window-size=1440,900", "about:blank",
  ], { stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch { /* not up */ }
    await wait(250);
  }
  let cdp = null;
  for (let i = 0; i < 40 && !cdp; i++) {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page?.webSocketDebuggerUrl) cdp = await CDP.connect(page.webSocketDebuggerUrl);
    else await wait(250);
  }
  try {
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    if (PIN !== undefined) {
      await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__bgQualityPin = ${Number(PIN)};` });
    }
    await cdp.send("Page.navigate", { url: BASE + "/" });
    for (let i = 0; i < 100; i++) {
      await wait(200);
      try { if (await evalJs(cdp, "document.readyState === 'complete'")) break; } catch { /* navigating */ }
    }
    console.log(PIN === undefined ? "== ADAPTIVE (no pin) ==" : `== PINNED to ${PIN} ==`);
    for (let i = 1; i <= 12; i++) {
      const info = JSON.parse(await evalJs(cdp, PROBE));
      console.log(`  t+${String(i).padStart(2)}s  quality=${info.q}  fps=${info.fps}  pin=${info.pinned}`);
    }
    const lit = await evalJs(cdp, `(() => {
      const c = document.querySelector('canvas');
      if (!c) return 'no canvas';
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let lit = 0, n = 0;
      for (let i = 0; i < d.length; i += 4 * 97) { const v = d[i] + d[i + 1] + d[i + 2]; n++; if (v > 12) lit++; }
      return Math.round((lit / n) * 100) + '% lit';
    })()`);
    const preset = await evalJs(cdp, "fetch('/api/site',{cache:'no-store'}).then(r=>r.json()).then(j=>j.backgroundPreset)");
    console.log(`  settled: canvas ${lit}   /api/site preset=${preset}`);
  } finally {
    cdp.close();
    try { proc.kill(); } catch { /* gone */ }
  }
  process.exit(0);
})().catch((e) => { console.error("PROBE FAILED:", e.message); process.exit(1); });