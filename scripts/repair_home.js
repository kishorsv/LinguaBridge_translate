const fs = require("fs");
const p = "app/page.tsx";
const raw = fs.readFileSync(p, "utf8");
const lines = raw.split("\n");
console.log("BEFORE total", lines.length, "line63:", JSON.stringify(lines[62]));
// lines index 62..68 correspond to file lines 63..69 (the corrupted injection)
lines.splice(62, 7,
  '          </div>',
  '          <Link href="/dashboard" className="btn-ghost !text-xs">Open my dashboard</Link>',
  '        </div>'
);
fs.writeFileSync(p, lines.join("\n"));
const after = fs.readFileSync(p, "utf8").split("\n");
console.log("AFTER total", after.length, "line60-66:");
for (let i = 59; i < 66; i++) console.log((i+1) + ": " + JSON.stringify(after[i]));
