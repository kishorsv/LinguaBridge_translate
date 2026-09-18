import fs from "fs";

(async () => {
  const base = "http://localhost:3000";
  const out = [];
  const checks = [
    ["/", ["CREATE IMPACT", "Student Ecosystem", "Where ideas become projects", "Join Community"]],
    ["/events", ["Event Center", "d to go", "Add to Calendar"]],
    ["/dashboard", ["Student Ecosystem"]],
    ["/admin", ["Student Ecosystem"]],
  ];
  for (const [p, needles] of checks) {
    try {
      const r = await fetch(base + p);
      const t = await r.text();
      const missing = needles.filter((n) => !t.includes(n));
      out.push(`${p} ${r.status} missing:[${missing.join(",")}]`);
    } catch (e) {
      out.push(`${p} ERR ${e.message}`);
    }
  }
  fs.writeFileSync("verify-final.log", out.join("\n"), "utf8");
})();