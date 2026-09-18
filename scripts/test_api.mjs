// Verify the home page renders with real data sections from DB.
const base = process.env.BASE_URL || "http://localhost:3000";
async function get(path) {
  // Connection: close prevents undici keep-alive sockets from triggering the
  // Windows libuv assertion during process.exit below.
  const r = await fetch(base + path, { headers: { Connection: "close" } });
  return { status: r.status, html: await r.text() };
}
(async () => {
  const { status, html } = await get("/");
  console.log("HOME status:", status, "bytes:", html.length);
  const kws = [
        "LEARN. BUILD. CONNECT.",
    "CREATE IMPACT",
    "Explore Events",
    "Join Community",
    "Upcoming events",
    "Coding Arena",
    "Hackathon spotlight",
    "Senior-Junior",
    "Community impact",
    "Ready to join",
    "Students Engaged",
  ];
  let ok = 0;
  for (const kw of kws) {
    const found = html.includes(kw);
    if (found) ok++;
    console.log(found ? "  \u2713 " + kw : "  \u2717 MISSING: " + kw);
  }
  console.log(`\n${ok}/${kws.length} keywords found on home page`);
  // Delay the forced exit 500ms so libuv finishes closing sockets (Windows
  // aborts on process.exit while a handle is mid-close). Non-unref'd on purpose:
  // guarantees this exit code is the one used.
  setTimeout(() => process.exit(ok === kws.length ? 0 : 1), 500);
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });

