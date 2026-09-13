const fs = require("fs");
const p = "app/page.tsx";
let lines = fs.readFileSync(p, "utf8").split("\n");
// Remove corrupted injected lines 63-71 (0-based 62..70), restore header close
lines.splice(62, 9,
  '            <p className="mt-1 max-w-2xl text-sm text-muted">Every card is driven by live database records.</p>',
  '          </div>',
  '          <a href="/dashboard" className="btn-ghost !text-xs">Open my dashboard</a>',
  '        </div>'
);
fs.writeFileSync(p, lines.join("\n"));
console.log("repaired header, total", lines.length);
