// Change the site background from the command line (no rebuild needed).
//
//   node scripts/set_background.mjs list                (show every preset)
//   node scripts/set_background.mjs preset tidal        (switch built-in animation)
//   node scripts/set_background.mjs media https://example.com/loop.mp4 video
//   node scripts/set_background.mjs media ""            (back to built-in animation)
//   node scripts/set_background.mjs show                (print current setting)
//
// Requires the dev/prod server running and the seeded admin account.

const base = process.env.BASE_URL || "http://localhost:3000";
const H = { "Content-Type": "application/json", Connection: "close" };
const [, , cmd, a, b] = process.argv;

async function site() {
  const r = await fetch(base + "/api/site", { headers: { Connection: "close" } });
  return r.json();
}

/** Preset catalogue comes from the API so the CLI never drifts from the source of truth. */
async function catalogue() {
  const r = await fetch(base + "/api/site?meta=1", { headers: { Connection: "close" } });
  if (!r.ok) throw new Error("could not load presets (" + r.status + ") — is the server running?");
  return r.json();
}

async function adminCookie() {
  const r = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ email: "admin@techsprint.college.edu", password: "Admin@12345" }),
  });
  if (!r.ok) throw new Error("admin login failed (" + r.status + ") — is the server seeded and running?");
  const list = r.headers.getSetCookie?.() ?? [r.headers.get("set-cookie") || ""];
  return list.map((c) => String(c).split(";")[0]).filter(Boolean).join("; ");
}

(async () => {
  if (cmd === "list") {
    const c = await catalogue();
    const cur = (await site()).backgroundPreset;
    console.log("Available background presets:\n");
    for (const p of c.presets) {
      const mark = p.key === cur ? " \u2190 active" : "";
      console.log(`  ${p.key.padEnd(15)} ${String(p.style).padEnd(7)} ${p.label}${mark}`);
      console.log(`  ${"".padEnd(15)}         ${p.blurb}`);
    }
    console.log("\nSet one with:  node scripts/set_background.mjs preset <key>");
    return;
  }

  if (!cmd || cmd === "show") {
    const s = await site();
    console.log("preset     :", s.backgroundPreset);
    console.log("media url  :", s.backgroundUrl || "(none — built-in animated background)");
    console.log("media type :", s.backgroundType);
    return;
  }

  const cookie = await adminCookie();
  let body;

  if (cmd === "preset") {
    body = { kind: "settings", backgroundPreset: a };
  } else if (cmd === "media") {
    body = { kind: "settings", backgroundUrl: a || "", backgroundType: b || "image" };
  } else {
    console.log("Unknown command. Use: list | preset <key> | media <url> [image|video] | show");
    process.exitCode = 1;
    return;
  }

  const r = await fetch(base + "/api/admin", {
    method: "POST",
    headers: { ...H, Cookie: cookie },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("save failed (" + r.status + ")");

  const s = await site();
  console.log("Saved. Live now:");
  console.log("preset     :", s.backgroundPreset);
  console.log("media url  :", s.backgroundUrl || "(none — built-in animated background)");
  console.log("media type :", s.backgroundType);
})().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});