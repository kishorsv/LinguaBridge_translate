// Dev smoke test for the platform (not shipped to users).
const BASE = "http://localhost:3000";
async function main() {
  const res = [];
  let fail = false;
  function expect(ok, label) { if (!ok) { fail = true; res.push("FAIL " + label); } }
  async function hit(path, opts = {}) {
    const r = await fetch(BASE + path, opts);
    let body = null;
    try { body = await r.json(); } catch { }
    return { status: r.status, body, headers: r.headers };
  }
  const pages = ["/", "/events", "/workshops", "/hackathons", "/coding", "/tech-talks", "/gaming", "/projects", "/resources", "/leaderboard", "/career", "/ai-tools", "/calendar", "/announcements", "/outcomes", "/about", "/social-impact", "/login", "/register", "/verify/CERT-2026-001", "/admin"];
  for (const p of pages) { const r = await hit(p); res.push(`${p} ${r.status}`); expect(r.status === 200, p); }
  // auth + admin + student flow
  const login = await hit("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "admin@techsprint.college.edu", password: "Admin@12345" }) });
  res.push(`login ${login.status}`);
  const cookie = login.headers.get("set-cookie")?.split(";")[0] || "";
  const admin = await hit("/api/admin", { headers: { Cookie: cookie } });
  res.push(`admin auth ${admin.status} tot.users=${admin.body.totals?.users}`);
  expect(admin.status === 200, "admin auth");
  // unauthenticated admin rejected
  const adminAnon = await hit("/api/admin");
  res.push(`admin anon ${adminAnon.status}`);
  expect(adminAnon.status === 403, "admin anon rejected");
  // student login as seeded learner
  const slogin = await hit("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "arjun@college.edu", password: "Student@123" }) });
  const scookie = slogin.headers.get("set-cookie")?.split(";")[0] || "";
  res.push(`student login ${slogin.status}`);
  expect(slogin.status === 200, "student login");
  const dash = await hit("/api/dashboard", { headers: { Cookie: scookie } });
  res.push(`dashboard ${dash.status} points=${dash.body.points}`);
  expect(dash.status === 200, "dashboard");
  // register for first event
  const events = await hit("/api/events");
  const ev = events.body.events[0];
  const reg = await hit("/api/registrations", { method: "POST", headers: { "Content-Type": "application/json", Cookie: scookie }, body: JSON.stringify({ eventId: ev.id }) });
  res.push(`register ${reg.status} (${reg.body.error || "ok"})`);
  expect(reg.status === 200, "register");
  // code submission
  const submit = await hit("/api/content", { method: "POST", headers: { "Content-Type": "application/json", Cookie: scookie }, body: JSON.stringify({ kind: "submit-code", challengeId: "ch_two_sum", code: "def solve(nums):\n    seen = {}\n    for i, x in enumerate(nums):\n        if x in seen: return [seen[x], i]\n        seen[x] = i", language: "python" }) });
  res.push(`submit ${submit.status} passed=${submit.body.passed}`);
  expect(submit.status === 200 && submit.body.passed === true, "code submit");
  // certificates
  const certs = await hit("/api/certificates?code=CERT-2026-001");
  res.push(`cert verify ${JSON.stringify(certs.body)}`);
  expect(certs.body.certificate?.certId === "CERT-2026-001", "cert verify");
  console.log(res.join("\n"));
  console.log("SMOKE", fail ? "FAIL" : "PASS");
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });