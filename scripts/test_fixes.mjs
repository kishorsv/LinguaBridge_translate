// Focused regression test for the two bug fixes:
// 1. Hackathon team submit now sends teamId (was "Team not found" before).
// 2. /resources?category=... honors the filter (learning-track links from home).
// Deterministic exit: "Connection: close" prevents undici keep-alive sockets from
// crashing the process at exit on Windows (libuv assertion).
const base = process.env.BASE_URL || "http://localhost:3000";

async function req(path, { method = "GET", body, cookie = "" } = {}) {
  const headers = { "Content-Type": "application/json", Connection: "close" };
  if (cookie) headers.Cookie = cookie;
  const r = await fetch(base + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  let data; try { data = await r.json(); } catch { data = null; }
  return { status: r.status, data, setCookie: r.headers.get("set-cookie") };
}
async function page(path, cookie = "") {
  const headers = { Connection: "close" };
  if (cookie) headers.Cookie = cookie;
  const r = await fetch(base + path, { headers });
  return { status: r.status, html: await r.text() };
}
let failed = false;
const ok = (name, cond, detail = "") => { if (!cond) failed = true; console.log(`${cond ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); };

(async () => {
  // Login as the seeded student (Arjun) — regular STUDENT role.
  let r = await req("/api/auth/login", { method: "POST", body: { email: "arjun@college.edu", password: "Student@123" } });
  ok("login student", r.status === 200 && r.setCookie, `status ${r.status}`);
  const cookie = r.setCookie ? r.setCookie.split(";")[0] : "";

  // Find an upcoming hackathon
  const dbEvents = await req("/api/events");
  // hackathons are not in /api/events — pull from public page data via /api/content
  const content = await req("/api/content");
  const hackathons = content.data?.hackathons || [];
  const active = hackathons.find((h) => h.status !== "completed");
  if (!active) { console.log("SKIP team flow — no active hackathon in DB"); }
  else {
    // Idempotent: reuse Arjun's existing team if a previous run created one (API enforces one team per student).
    const loginId = (await req("/api/auth/me", { cookie })).data?.user?.id;
    const teams = (await req(`/api/hackathon-teams?hackathonId=${active.id}`)).data?.teams || [];
    let teamId = teams.find((t) => t.leaderId === loginId || t.members?.includes(loginId))?.id;
    if (teamId) {
      ok("team reuse existing", true, teamId);
    } else {
      const suffix = Date.now().toString(36);
      r = await req("/api/hackathon-teams", { method: "POST", cookie, body: { action: "create", hackathonId: active.id, teamName: "Debug Squad " + suffix } });
      ok("team create", r.status === 200 && r.data?.team?.id, `status ${r.status} ${JSON.stringify(r.data).slice(0, 80)}`);
      teamId = r.data?.team?.id;
    }

    // Submit project WITH teamId (the fixed path)
    r = await req("/api/hackathon-teams", { method: "POST", cookie, body: { action: "submit", hackathonId: active.id, teamId, project: "CampusFix", github: "https://github.com/x/y", demo: "https://y.dev" } });
    ok("team submit (teamId)", r.status === 200 && r.data?.team?.submitted === true, `status ${r.status} submitted=${r.data?.team?.submitted}`);
    ok("team submit stored fields", r.data?.team?.project === "CampusFix" && !!r.data?.team?.github);

    // Regression guard: submit WITHOUT teamId must fail (API contract intact)
    r = await req("/api/hackathon-teams", { method: "POST", cookie, body: { action: "submit", hackathonId: active.id, project: "NoTeam" } });
    ok("submit without teamId rejected", r.status === 404, `status ${r.status}`);

    // Unauthenticated create must 401
    r = await req("/api/hackathon-teams", { method: "POST", body: { action: "create", hackathonId: active.id, teamName: "Ghost" } });
    ok("unauth create 401", r.status === 401, `status ${r.status}`);
  }

  // Resources page: category filter renders and matches (use a category that EXISTS in seed: "GitHub")
  const all = await page("/resources");
  ok("resources page 200", all.status === 200, `status ${all.status}`);
  const filtered = await page("/resources?category=" + encodeURIComponent("GitHub"));
  ok("resources filtered 200", filtered.status === 200, `status ${filtered.status}`);
  ok("resources filter applied", filtered.html.includes("Resource Library") && !filtered.html.includes("No resources in this category yet"), "category=GitHub (exists in DB)");
  // Lenient slug match: home learning-track links use kebab-case slugs like "github"
  const slug = await page("/resources?category=github");
  ok("resources slug match", !slug.html.includes("No resources in this category yet"), "category=github matches DB category 'GitHub'");
  const bogus = await page("/resources?category=zzz-nothing");
  ok("resources empty state", bogus.html.includes("No resources in this category yet"), "bogus category shows empty state");
  console.log(failed ? "RESULT: FAIL" : "RESULT: ALL PASS");
  // Delay the forced exit 500ms so libuv finishes closing sockets (Windows
  // aborts on process.exit while a handle is mid-close). NOT unref'd: if the
  // loop drained first, an unref'd timer would let the process exit 0 even on failure.
  setTimeout(() => process.exit(failed ? 1 : 0), 500);
})().catch((e) => { console.error("TEST CRASHED:", e.message); process.exit(1); });
