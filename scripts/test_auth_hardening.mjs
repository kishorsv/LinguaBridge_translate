// End-to-end verification for the auth hardening phase:
//   logout · forgot-password · reset-password · admin reset-requests · middleware page guard
//
//   node scripts/test_auth_hardening.mjs
//
// Requires the dev/prod server running and the seeded admin account.
// Self-healing: it temporarily changes the admin password, verifies everything,
// then restores the original credentials — so the suite is safe to re-run.
//
// Deterministic exit: "Connection: close" prevents undici keep-alive sockets
// from crashing the process at exit on Windows (libuv assertion).

const base = process.env.BASE_URL || "http://localhost:3000";
const H = { "Content-Type": "application/json", Connection: "close" };
const ADMIN = { email: "admin@techsprint.college.edu", password: "Admin@12345" };
const TMP_PASSWORD = "TmpPass@9876";

let pass = 0;
let fail = 0;
function ok(cond, label) {
  if (cond) { pass++; console.log("\u2713 " + label); }
  else { fail++; console.log("\u2717 " + label); }
}

async function adminCookie(password = ADMIN.password) {
  const r = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ email: ADMIN.email, password }),
  });
  if (!r.ok) throw new Error("admin login failed (" + r.status + ")");
  const list = r.headers.getSetCookie?.() ?? [r.headers.get("set-cookie") || ""];
  return list.map((c) => String(c).split(";")[0]).filter(Boolean).join("; ");
}

async function outstandingRequests(cookie) {
  const r = await fetch(base + "/api/auth/reset-requests", {
    headers: { Cookie: cookie, Connection: "close" },
  });
  return r.json();
}

async function requestReset(email) {
  await fetch(base + "/api/auth/forgot", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ email }),
  });
}

async function latestLinkFor(cookie, email) {
  const d = await outstandingRequests(cookie);
  const mine = (d.requests || []).filter((r) => r.email === email);
  return mine.length ? mine[0].link : null;
}

(async () => {
  // 1 ── logout endpoint
  const cookie = await adminCookie();
  const lo = await fetch(base + "/api/auth/logout", {
    method: "POST",
    headers: { ...H, Cookie: cookie, Connection: "close" },
  });
  const setCookie = (lo.headers.getSetCookie?.() ?? []).join(" ");
  ok(lo.ok, "POST /api/auth/logout responds ok");
  ok(/ts_session=;/i.test(setCookie) || /max-age=0/i.test(setCookie), "logout clears the session cookie");

  // 2 ── middleware page guard (no cookie at all)
  for (const path of ["/admin", "/dashboard"]) {
    const res = await fetch(base + path, { redirect: "manual", headers: { Connection: "close" } });
    const loc = res.headers.get("location") || "";
    ok(res.status === 307 || res.status === 302, "unauthenticated " + path + " redirects (" + res.status + ")");
    ok(loc.includes("/login"), path + " redirect target is /login");
  }

  // 3 ── reset-requests is admin-only
  const anon = await fetch(base + "/api/auth/reset-requests", { headers: { Connection: "close" } });
  ok(anon.status === 403, "reset-requests blocked for anonymous callers (403)");

  // 4 ── no enumeration: unknown email must not create a request
  await requestReset("ghost@nowhere.example");
  let ac = await adminCookie();
  const ghost = await outstandingRequests(ac);
  ok(Array.isArray(ghost.requests), "admin can list reset requests");
  ok(
    !(ghost.requests || []).some((r) => r.email === "ghost@nowhere.example"),
    "unknown email creates no reset request (no account enumeration)"
  );

  // 5 ── forgot with a real account creates a high-entropy single-use link
  await requestReset(ADMIN.email);
  ac = await adminCookie();
  const link1 = await latestLinkFor(ac, ADMIN.email);
  ok(!!link1, "reset request created for admin email");
  const token1 = link1 ? new URL(link1, base).searchParams.get("token") : "";
  ok(!!token1 && token1.length >= 32, "reset token present and high-entropy");

  // 6 ── reset works; old password stops working; new one logs in
  const r1 = await fetch(base + "/api/auth/reset", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ token: token1, password: TMP_PASSWORD }),
  });
  ok(r1.ok, "reset with a valid token succeeds");
  ok(
    (await fetch(base + "/api/auth/login", { method: "POST", headers: H, body: JSON.stringify(ADMIN) })).status === 401,
    "old password is no longer accepted (401)"
  );
  ok(
    (await fetch(base + "/api/auth/login", {
      method: "POST",
      headers: H,
      body: JSON.stringify({ email: ADMIN.email, password: TMP_PASSWORD }),
    })).ok,
    "new password logs in"
  );

  // 7 ── single-use: replaying the token must fail
  const replay = await fetch(base + "/api/auth/reset", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ token: token1, password: "Another@1234" }),
  });
  ok(replay.status === 400, "reusing a consumed token is rejected (400)");

  // 8 ── weak password rejected (a failed attempt does NOT consume the token)
  await requestReset(ADMIN.email);
  ac = await adminCookie(TMP_PASSWORD);
  const link2 = await latestLinkFor(ac, ADMIN.email);
  const token2 = link2 ? new URL(link2, base).searchParams.get("token") : "";
  ok(!!token2, "second reset link issued");
  const weak = await fetch(base + "/api/auth/reset", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ token: token2, password: "short" }),
  });
  ok(weak.status === 400, "short password rejected (400)");

  // 9 ── restore the original admin password via that same link
  const r2 = await fetch(base + "/api/auth/reset", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ token: token2, password: ADMIN.password }),
  });
  ok(r2.ok, "admin password restored via the link");
  ok(
    (await fetch(base + "/api/auth/login", { method: "POST", headers: H, body: JSON.stringify(ADMIN) })).ok,
    "original admin credentials work again"
  );

  // 10 ── new pages render
  for (const path of ["/forgot-password", "/reset-password", "/login"]) {
    const res = await fetch(base + path, { headers: { Connection: "close" } });
    ok(res.status === 200, path + " renders (200)");
  }

  console.log("\n" + (fail === 0 ? "ALL AUTH-HARDENING TESTS PASSED" : fail + " TEST(S) FAILED"));
  process.exitCode = fail === 0 ? 0 : 1;
})().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
