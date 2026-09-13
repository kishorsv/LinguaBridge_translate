const fs = require("fs");
const p = "app/page.tsx";
let lines = fs.readFileSync(p, "utf8").split("\n");
// Keep up to the first occurrence of a line that is exactly "    </div>" followed by "  );" and "}"
let out = [];
let closed = false;
for (let i = 0; i < lines.length; i++) {
  out.push(lines[i]);
  if (!closed && lines[i].trim() === "</div>" && (lines[i+1]||"").trim() === ");" && (lines[i+2]||"").trim() === "}") {
    out.push(lines[i+1]);
    out.push(lines[i+2]);
    closed = true;
    break;
  }
}
fs.writeFileSync(p, out.join("\n"));
console.log("truncated to " + out.length + " lines, closed=" + closed);
