import fs from "fs";

const base = process.env.BASE_URL || "http://localhost:3000";
const out = [];

(async () => {
  const pages = [
    "/",
    "/events",
    "/about",
    "/members",
    "/leaderboard",
    "/coding",
    "/hackathons",
    "/resources",
    "/projects",
    "/search?q=python",
    "/verify/CERT-2026-001",
  ];
  for (const p of pages) {
    try {
      const r = await fetch(base + p, { redirect: "manual" });
      const t = await r.text();
      out.push(
        `${p} ${r.status} nav:${t.includes("Student Ecosystem")} footer:${t.includes(
          "Student-led"
        )} bytes:${t.length}`
      );
    } catch (e) {
      out.push(`${p} ERR ${e.message}`);
    }
  }
  fs.writeFileSync("runtime-check.log", out.join("\n"), "utf8");
  console.log(out.join("\n"));
})();