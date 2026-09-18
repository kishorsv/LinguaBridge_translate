import fs from "fs";

const base = process.env.BASE_URL || "http://localhost:3000";
const out = [];

async function req(path, { method = "GET", body, cookie = "" } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;
  const opts = { method, headers };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const r = await fetch(base + path, opts);
  const setCookie = r.headers.get("set-cookie") || "";
  return { status: r.status, data: await r.text(), setCookie };
}

(async () => {
  // 1. Login as demo student
  let r = await req("/api/auth/login", {
    method: "POST",
    body: { email: "arjun@college.edu", password: "Student@123" },
  });
  out.push(`login ${r.status} ${r.data.slice(0, 80)} cookie:${!!r.setCookie}`);
  let cookie = r.setCookie ? r.setCookie.split(";")[0] : "";

  // 2. Dashboard page HTML
  r = await req("/dashboard", { cookie });
  out.push(
    `dashboard-page ${r.status} welcome:${r.data.includes("Welcome,")} stats:${r.data.includes(
      "Community Points"
    )} hdr:${r.data.includes("Student Ecosystem")}`
  );

  // 3. Dashboard API
  r = await req("/api/dashboard", { cookie });
  const d = JSON.parse(r.data);
  out.push(
    `dashboard-api ${r.status} user:${d.user?.name} regs:${d.registrations?.length} certs:${d.certificates?.length} notifs:${d.notifications?.length}`
  );

  // 4. Unauthed admin API must 403
  r = await req("/api/admin", {});
  out.push(`admin-api-noauth ${r.status} ${r.data.slice(0, 60)}`);

  // 5. Registration event detail API
  r = await req("/api/events");
  const ev = JSON.parse(r.data);
  const first = ev.events?.[0];
  if (first) {
    r = await req(`/api/events/${first.id}`);
    out.push(`event-detail-api ${r.status} title:${JSON.parse(r.data).event?.title}`);
  }

  r = await req("/api/stats");
  const s = JSON.parse(r.data);
  out.push(`stats ${r.status} members:${s.stats?.members} events:${s.stats?.events}`);

  fs.writeFileSync("runtime-auth.log", out.join("\n"), "utf8");
  console.log(out.join("\n"));
})().catch((e) => {
  fs.writeFileSync("runtime-auth.log", "ERR " + e.message, "utf8");
  console.error(e);
  process.exit(1);
});