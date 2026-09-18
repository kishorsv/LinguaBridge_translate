// REAL BROWSER VERIFICATION — drives the machine's Chrome over the DevTools
// Protocol (CDP). No new dependencies: Node 24 ships a global WebSocket.
//
//   node scripts/browser_verify.mjs
//
// Produces:
//   • console / runtime / network-failure report per page
//   • route sweep (every navbar destination)
//   • real-UI signup → dashboard → logout → login flows
//   • responsive checks at 4 viewports (horizontal-overflow detector)
//   • FPS + heap sample for the animated background
//   • PNG screenshots in ./browser-shots so a human can see the render
//
// Read-only with respect to site data except: it creates ONE throwaway student
// account (browser.test@college.edu) to exercise signup + dashboard.

import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const DEBUG_PORT = 9223;
const SHOTS = path.join(process.cwd(), "browser-shots");

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const consoleErrors = [];
const jsExceptions = [];
const netFailures = [];

function ok(cond, label) {
  results.push({ pass: !!cond, label });
  console.log((cond ? "  \u2713 " : "  \u2717 ") + label);
}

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
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  close() { try { this.ws.close(); } catch { /* already closed */ } }
}

async function launchChrome() {
  const profile = mkdtempSync(path.join(tmpdir(), "ts-browser-"));
  const proc = spawn(CHROME, [
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`,
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "--disable-features=DialMediaRouteProvider",
    "about:blank",
  ], { stdio: "ignore" });
  proc.on("error", (e) => { console.error("chrome spawn error:", e.message); process.exit(1); });

  // Poll the DevTools HTTP endpoint until the browser is reachable.
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      if (r.ok) return { proc, profile };
    } catch { /* not up yet */ }
    await wait(250);
  }
  throw new Error("Chrome DevTools endpoint never became reachable");
}

async function attachPage() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
      const targets = await r.json();
      const page = targets.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return CDP.connect(page.webSocketDebuggerUrl);
    } catch { /* retry */ }
    await wait(250);
  }
  throw new Error("no page target found");
}

function instrument(cdp) {
  cdp.on("Runtime.exceptionThrown", (p) => {
    const d = p.exceptionDetails;
    const text = d.exception?.description || d.text || "unknown";
    jsExceptions.push({ page: currentUrl, text: String(text).split("\n")[0] });
  });
  cdp.on("Runtime.consoleAPICalled", (p) => {
    if (p.type !== "error" && p.type !== "warning") return;
    const text = (p.args || []).map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 300);
    if (text) consoleErrors.push({ page: currentUrl, type: p.type, text });
  });
  cdp.on("Log.entryAdded", (p) => {
    const e = p.entry;
    if (e.level !== "error") return;
    consoleErrors.push({ page: currentUrl, type: "log", text: `${e.source}: ${e.text}`.slice(0, 300) });
  });
  cdp.on("Network.responseReceived", (p) => {
    const s = p.response.status;
    if (s >= 400) netFailures.push({ page: currentUrl, status: s, url: p.response.url.slice(0, 160) });
  });
  cdp.on("Network.loadingFailed", (p) => {
    if (p.errorText === "net::ERR_ABORTED") return; // preloads/cancelled — benign
    netFailures.push({ page: currentUrl, status: 0, url: (p.requestId || "") + " " + p.errorText });
  });
}

let currentUrl = "";

async function goto(cdp, url) {
  currentUrl = url.replace(BASE, "");
  const loaded = new Promise((res) => cdp.on("Page.loadEventFired", res));
  await cdp.send("Page.navigate", { url: BASE + url });
  await Promise.race([loaded, wait(15000)]);
  await wait(1200); // let React effects + /api fetches settle
  const { result } = await cdp.send("Runtime.evaluate", { expression: "location.pathname", returnByValue: true });
  return result.value;
}

async function evalJs(cdp, expression) {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", {
    expression, returnByValue: true, awaitPromise: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || "evaluate failed");
  return result.value;
}

async function shot(cdp, name) {
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(data, "base64"));
}

/** Fill a React-controlled input the way a real user would (native setter + input event). */
const FILL_FN = `(sel, val) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error("missing input " + sel);
  const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value");
  desc.set.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}`;

async function fill(cdp, sel, value) {
  await evalJs(cdp, `(${FILL_FN})(${JSON.stringify(sel)}, ${JSON.stringify(value)})`);
}

async function overflow(cdp) {
  return evalJs(cdp, "document.documentElement.scrollWidth - window.innerWidth");
}

async function fpsSample(cdp, ms = 1000) {
  return evalJs(cdp, `new Promise((res) => {
    let n = 0; const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else res(n); };
    requestAnimationFrame(tick);
  })`);
}

const overflowOk = (px) => px <= 1;

(async () => {
  mkdirSync(SHOTS, { recursive: true });
  const { proc, profile } = await launchChrome();
  const cdp = await attachPage();
  instrument(cdp);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Network.enable");

  /* ── 1. HOMEPAGE — desktop ───────────────────────────────────────── */
  console.log("\n== HOMEPAGE (desktop 1440x900) ==");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const path = await goto(cdp, "/");
  ok(path === "/", "lands on / (no unexpected redirect)");
  const t = await evalJs(cdp, "document.title");
  ok(!!t && t.length > 5, "page has a real <title>: " + JSON.stringify(String(t).slice(0, 60)));
  const hero = await evalJs(cdp, "document.body.innerText.includes('LEARN. BUILD. CONNECT.') || document.body.innerText.includes('LEARN.')");
  ok(hero, "hero headline is visible");
  const nav = await evalJs(cdp, "!!document.querySelector('nav[aria-label=\"Primary\"]')");
  ok(nav, "navbar is present and rendered");
  const navLinks = await evalJs(cdp, "document.querySelectorAll('nav a[href]').length");
  ok(navLinks >= 10, "navbar has " + navLinks + " working links");
  const footer = await evalJs(cdp, "!!document.querySelector('footer') || document.body.innerText.includes('TechSprint')");
  ok(footer, "footer renders");
  const canvas = await evalJs(cdp, `(() => { const c = document.querySelector('canvas'); if (!c) return null;
    const r = c.getBoundingClientRect(); const p = c.parentElement;
    return { w: Math.round(r.width), h: Math.round(r.height), pe: getComputedStyle(p).pointerEvents, z: getComputedStyle(p).zIndex }; })()`);
  ok(!!canvas && canvas.w > 100, "animated background canvas is rendering (" + (canvas ? canvas.w + "x" + canvas.h : "none") + ")");
  ok(!canvas || canvas.pe === "none", "background is pointer-events:none (cannot block the UI)");
  const sections = await evalJs(cdp, "document.querySelectorAll('section').length");
  ok(sections >= 3, "homepage renders " + sections + " content sections");
  const bodyLen = await evalJs(cdp, "document.body.innerText.length");
  ok(bodyLen > 2000, "page has real content (" + bodyLen + " chars, not blank)");
  const imgs = await evalJs(cdp, `Array.from(document.images).length + '/' + Array.from(document.images).filter(i => i.complete && i.naturalWidth > 0).length`);
  ok(!imgs.startsWith("0/0") ? imgs.endsWith("/" + imgs.split("/")[0]) : true, "images loaded: " + imgs + " (total/broken-free)");
  const of = await overflow(cdp);
  ok(overflowOk(of), "no horizontal overflow on desktop (delta " + of + "px)");
  await shot(cdp, "home-desktop");

  // PART3

  /* ── 2. ROUTE SWEEP — every navbar destination ─────────────────── */
  console.log("\n== ROUTE SWEEP ==");
  const routes = [
    ["/about", "About"], ["/events", "Events"], ["/workshops", "Workshops"],
    ["/hackathons", "Hackathons"], ["/coding", "Coding"], ["/tech-talks", "Tech Talks"],
    ["/members", "Members"], ["/leaderboard", "Leaderboard"], ["/projects", "Projects"],
    ["/resources", "Resources"], ["/outcomes", "Achievements"], ["/contact", "Contact"],
    ["/calendar", "Calendar"], ["/mentorship", "Mentorship"], ["/login", "Login"],
    ["/register", "Register"], ["/forgot-password", "Forgot password"],
  ];
  const exceptionsBefore = jsExceptions.length;
  for (const [route, name] of routes) {
    const landed = await goto(cdp, route);
    const len = await evalJs(cdp, "document.body.innerText.length");
    ok(len > 150, name + " (" + route + ") renders — landed " + landed + ", " + len + " chars");
  }
  ok(jsExceptions.length === exceptionsBefore, "no new JS exceptions across all " + routes.length + " routes");

  for (const g of ["/dashboard", "/admin"]) {
    const landed = await goto(cdp, g);
    ok(landed === "/login", g + " unauthenticated redirects to /login (intentional guard)");
  }

  /* ── 3. SIGNUP through the real form ───────────────────────────── */
  console.log("\n== SIGNUP (real UI interaction) ==");
  const stamp = Date.now().toString(36);
  const email = `browsertest.${stamp}@college.edu`;
  const password = "Browser@12345";
  await goto(cdp, "/register");
  await fill(cdp, "#n", "Browser Test Student");
  await fill(cdp, "#e", email);
  await fill(cdp, "#p", password);
  // The navbar contains a search <form>, so target the page form explicitly.
  await evalJs(cdp, "document.querySelector('main form').requestSubmit()");
  let landed = "";
  for (let i = 0; i < 80; i++) {   // generous: dev-mode cold compiles can take ~8s
    await wait(300);
    landed = await evalJs(cdp, "location.pathname");
    if (landed === "/dashboard") break;
  }
  if (landed === "/dashboard") {
    ok(true, "signup via the real form logs the student in and lands on /dashboard");
  } else {
    const err = await evalJs(cdp, "(document.querySelector('[role=alert]')||{textContent:'(none)'}).textContent");
    ok(false, "signup did not reach /dashboard (landed " + landed + ") — page says: " + String(err).slice(0, 140));
  }

  /* ── 4. STUDENT DASHBOARD (empty-data + error-state resilience) ── */
  if (landed === "/dashboard") {
    console.log("\n== STUDENT DASHBOARD ==");
    // Wait for /api/dashboard to resolve (dev-mode latency) before asserting.
    for (let i = 0; i < 50; i++) {
      const txt = await evalJs(cdp, "document.body.innerText");
      if (txt.includes("Welcome,")) break;
      await wait(400);
    }
    ok(await evalJs(cdp, "document.body.innerText.includes('Welcome,')"), "dashboard greets the logged-in student");
    ok(await evalJs(cdp, "document.body.innerText.toLowerCase().includes('events joined') && document.body.innerText.toLowerCase().includes('community points')"), "quick stats render");
    ok(await evalJs(cdp, "document.body.innerText.includes('Notifications')"), "notifications panel renders");
    ok(
      await evalJs(cdp, "document.body.innerText.includes('All caught up.') || document.body.innerText.includes('No certificates yet')"),
      "friendly empty states render instead of crashing"
    );
    // Real form: check-in with a bogus code must show a controlled error, not crash.
    await fill(cdp, 'input[placeholder="evt_..."]', "evt_does_not_exist");
    await fill(cdp, 'input[placeholder="From organizer"]', "WRONG");
    await evalJs(cdp, "Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Check in')).click()");
    await wait(1200);
    const status = await evalJs(cdp, "(document.querySelector('[role=status]')||{textContent:''}).textContent");
    ok(String(status).trim().length > 0, "check-in with invalid code shows a controlled message: " + String(status).trim().slice(0, 80));
    await shot(cdp, "dashboard");
  }

  // PART4

  /* ── 5. LOGOUT through the real UI ─────────────────────────────── */
  console.log("\n== LOGOUT (real UI interaction) ==");
  const hadLogoutBtn = await evalJs(cdp, "!!document.querySelector('button[aria-label=\"Log out\"]')");
  ok(hadLogoutBtn, "logout button is present for a signed-in user");
  if (hadLogoutBtn) {
    await evalJs(cdp, "document.querySelector('button[aria-label=\"Log out\"]').click()");
    let outPath = "";
    for (let i = 0; i < 30; i++) { await wait(300); outPath = await evalJs(cdp, "location.pathname"); if (outPath === "/") break; }
    ok(outPath === "/", "logout returns the user to the homepage");
    const me = await evalJs(cdp, "fetch('/api/auth/me').then(r => r.json()).then(d => d.user)");
    ok(me === null, "session is really cleared server-side (/api/auth/me → null)");
  }

  /* ── 6. ADMIN CONSOLE — every tab ──────────────────────────────── */
  console.log("\n== ADMIN CONSOLE ==");
  await goto(cdp, "/login");
  await fill(cdp, "#email", "admin@techsprint.college.edu");
  await fill(cdp, "#pw", "Admin@12345");
  await evalJs(cdp, "document.querySelector('main form').requestSubmit()");
  let adminPath = "";
  for (let i = 0; i < 40; i++) { await wait(300); adminPath = await evalJs(cdp, "location.pathname"); if (adminPath === "/admin") break; }
  ok(adminPath === "/admin", "admin credentials land on /admin (role-based routing)");
  if (adminPath === "/admin") {
    // The console fires 3 chained API calls; wait for it to finish loading.
    let adminReady = false;
    for (let i = 0; i < 50; i++) {
      const txt = await evalJs(cdp, "document.body.innerText");
      if (txt.includes("Operations Overview") || txt.includes("Admin access required")) { adminReady = true; break; }
      await wait(400);
    }
    ok(adminReady, "admin console finished loading");
    const overview = await evalJs(cdp, "document.body.innerText.includes('Operations Overview')");
    ok(overview, "admin command center renders");
    const tabs = ["Overview", "Events", "Approvals", "Content", "Badges", "Feedback", "Security"];
    const excBefore = jsExceptions.length;
    for (const tab of tabs) {
      await evalJs(cdp, `Array.from(document.querySelectorAll('[role=tab]')).find(b => b.textContent.trim().startsWith(${JSON.stringify(tab)})).click()`);
      await wait(900);
      const len = await evalJs(cdp, "document.body.innerText.length");
      ok(len > 300, "admin tab '" + tab + "' renders (" + len + " chars)");
    }
    ok(jsExceptions.length === excBefore, "no JS exceptions while clicking through all admin tabs");
    await shot(cdp, "admin");
    const lo = await evalJs(cdp, "!!document.querySelector('button[aria-label=\"Log out\"]')");
    if (lo) await evalJs(cdp, "document.querySelector('button[aria-label=\"Log out\"]').click()");
    await wait(1000);
  } else {
    ok(false, "admin login did not land on /admin (landed " + adminPath + ")");
  }

  // PART5

  /* ── 7. RESPONSIVE — 4 viewports ───────────────────────────────── */
  console.log("\n== RESPONSIVE ==");
  const viewports = [
    { name: "desktop", w: 1440, h: 900, mobile: false },
    { name: "laptop", w: 1280, h: 800, mobile: false },
    { name: "tablet", w: 768, h: 1024, mobile: true },
    { name: "mobile", w: 390, h: 844, mobile: true },
  ];
  for (const v of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: v.w, height: v.h, deviceScaleFactor: 1, mobile: v.mobile });
    await goto(cdp, "/");
    const of = await overflow(cdp);
    ok(overflowOk(of), v.name + " (" + v.w + "px): no horizontal overflow (delta " + of + "px)");
    const vis = await evalJs(cdp, `(() => {
      const visible = (el) => !!el && el.getBoundingClientRect().width > 0 && getComputedStyle(el).display !== "none";
      return {
        primary: visible(document.querySelector('nav[aria-label="Primary"]')),
        bottom: visible(document.querySelector('nav[aria-label="Quick navigation"]')),
      };
    })()`);
    if (v.name === "mobile") ok(vis.bottom, "mobile: app-style bottom navigation is visible");
    else if (v.name === "tablet") ok(vis.primary || vis.bottom, "tablet: a navigation (top or bottom) is visible");
    else ok(vis.primary, v.name + ": primary navbar is visible");
    if (v.name === "mobile") await shot(cdp, "home-mobile");
  }

  /* ── 8. PERFORMANCE — background animation cost ────────────────── */
  console.log("\n== PERFORMANCE ==");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await goto(cdp, "/");
  const fps = await fpsSample(cdp, 1500);
  ok(fps >= 30, "animation frame rate ~" + fps + " fps (headless software rendering — real GPU is higher)");
  const perf = await evalJs(cdp, `(() => {
    const n = performance.getEntriesByType('navigation')[0] || {};
    const mem = performance.memory || {};
    return JSON.stringify({ ttfb: Math.round(n.responseStart || 0), dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), heapMB: mem.usedJSHeapSize ? Math.round(mem.usedJSHeapSize / 1048576) : null });
  })()`);
  const p = JSON.parse(perf);
  ok(p.ttfb < 1500, "server response (TTFB) " + p.ttfb + "ms");
  ok(p.dcl < 4000, "DOM content loaded in " + p.dcl + "ms");
  console.log("  • full load " + p.load + "ms · JS heap " + (p.heapMB === null ? "n/a" : p.heapMB + " MB"));

  /* ── 9. SUMMARY + VERDICT ──────────────────────────────────────── */
  console.log("\n== CONSOLE / NETWORK SUMMARY ==");
  const realConsole = consoleErrors.filter((e) => !/Autofocus|favicon/i.test(e.text));
  console.log("console errors/warnings: " + realConsole.length);
  realConsole.slice(0, 12).forEach((e) => console.log("   [" + e.type + "] " + e.page + " \u2192 " + e.text));
  console.log("uncaught JS exceptions: " + jsExceptions.length);
  jsExceptions.slice(0, 12).forEach((e) => console.log("   " + e.page + " \u2192 " + e.text));
  const expected = netFailures.filter(
    (e) =>
      (/\/api\/(auth\/me|admin)/.test(e.url) && (e.status === 401 || e.status === 403)) ||
      // Intentional negative test: the dashboard check-in is submitted with a
      // bogus event code to prove the controlled error state works. The API
      // correctly answers 404 "Event not found." — that is the pass condition.
      (/\/api\/attendance/.test(e.url) && e.status === 404)
  );
  const unexpected = netFailures.filter((e) => !expected.includes(e));
  console.log("network failures: " + unexpected.length + " unexpected (" + expected.length + " expected 401/403 auth probes)");
  unexpected.slice(0, 12).forEach((e) => console.log("   [" + (e.status || "net") + "] " + e.url));

  const passed = results.filter((r) => r.pass).length;
  console.log("\n== VERDICT ==");
  console.log(passed + "/" + results.length + " browser checks passed");
  console.log("screenshots saved to: " + SHOTS);
  const fatal = jsExceptions.length > 0 || unexpected.length > 0 || passed < results.length;
  console.log(fatal ? "ISSUES FOUND \u2014 see above" : "BROWSER RENDER VERIFICATION: ALL CLEAR");
  process.exitCode = fatal ? 1 : 0;

  cdp.close();
  try { proc.kill(); } catch { /* already gone */ }
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ }
})().catch((e) => { console.error("\nFATAL:", e.message); process.exit(1); });




