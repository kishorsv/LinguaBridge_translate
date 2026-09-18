// End-to-end check: admin-configurable site background (Admin → Site Settings).
// Verifies the setting is live without a rebuild, and is safely reverted after.
const base = process.env.BASE_URL || "http://localhost:3000";
const TEST_URL = "https://picsum.photos/1600/900";
const H = { "Content-Type": "application/json", Connection: "close" };

async function json(path, init) {
  const r = await fetch(base + path, { headers: H, ...init });
  let body = null;
  try { body = await r.json(); } catch { /* non-JSON */ }
  return { status: r.status, body };
}

(async () => {
  let fails = 0;
  const check = (name, ok, extra = "") => {
    console.log(`${ok ? "\u2713" : "\u2717"} ${name}${extra ? " — " + extra : ""}`);
    if (!ok) fails++;
  };

  // 1. Public endpoint reachable + correct shape
  const s0 = await json("/api/site");
  check("/api/site responds 200", s0.status === 200);
  check("default background is empty (built-in animation)", s0.body?.backgroundUrl === "");

  // 2. Login as admin
  const login = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ email: "admin@techsprint.college.edu", password: "Admin@12345" }),
  });
  const raw = login.headers.getSetCookie?.() ?? [login.headers.get("set-cookie") || ""];
  const cookie = raw.map((c) => String(c).split(";")[0]).filter(Boolean).join("; ");
  check("admin login succeeds", login.status === 200 && !!cookie);

  // 3. Guards: anonymous save must be rejected (server-side authorization)
  const anon = await json("/api/admin", {
    method: "POST",
    body: JSON.stringify({ kind: "settings", backgroundUrl: TEST_URL }),
  });
  check("anonymous settings save is blocked (403)", anon.status === 403);

  // 4. Admin sets a custom background link
  const save = await json("/api/admin", {
    method: "POST",
    headers: { ...H, Cookie: cookie },
    body: JSON.stringify({ kind: "settings", backgroundUrl: TEST_URL, backgroundType: "image" }),
  });
  check("admin saves background link", save.status === 200);

  // 5. Public endpoint reflects it immediately — no rebuild needed
  const s1 = await json("/api/site");
  check("backgroundUrl is live", s1.body?.backgroundUrl === TEST_URL, s1.body?.backgroundUrl);

  // 6. Site still renders
  const home = await fetch(base + "/", { headers: { Connection: "close" } });
  const html = await home.text();
  check("home page still renders", home.status === 200, `${html.length} bytes`);
  check("hero content intact", html.includes("CREATE IMPACT"));

  // 7. Revert so the database is left exactly as found
  await json("/api/admin", {
    method: "POST",
    headers: { ...H, Cookie: cookie },
    body: JSON.stringify({ kind: "settings", backgroundUrl: "" }),
  });
  const s2 = await json("/api/site");
  check("reverted to built-in animation", s2.body?.backgroundUrl === "");

  // ── Built-in background mood presets ──────────────────────────────
  const s3 = await json("/api/site");
  check("preset is exposed to the client", typeof s3.body?.backgroundPreset === "string", s3.body?.backgroundPreset);

  for (const key of ["plasma", "abyss", "neural", "minimal", "aurora"]) {
    const r = await json("/api/admin", {
      method: "POST",
      headers: { ...H, Cookie: cookie },
      body: JSON.stringify({ kind: "settings", backgroundPreset: key }),
    });
    const live = await json("/api/site");
    check(`preset "${key}" applies live`, r.status === 200 && live.body?.backgroundPreset === key, live.body?.backgroundPreset);
  }

  // Invalid preset must be rejected by the server, not persisted
  await json("/api/admin", {
    method: "POST",
    headers: { ...H, Cookie: cookie },
    body: JSON.stringify({ kind: "settings", backgroundPreset: "not-a-real-preset" }),
  });
  const bad = await json("/api/site");
  check(
    "invalid preset is rejected (falls back to default)",
    bad.body?.backgroundPreset === "aurora",
    bad.body?.backgroundPreset
  );

  // Home still renders after preset changes
  const home2 = await fetch(base + "/", { headers: { Connection: "close" } });
  check("home still renders after preset changes", home2.status === 200);

  console.log(fails === 0 ? "\nALL BACKGROUND TESTS PASSED" : `\n${fails} FAILURE(S)`);
  setTimeout(() => process.exit(fails === 0 ? 0 : 1), 500);
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });