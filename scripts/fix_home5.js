const fs = require("fs");
const p = "app/page.tsx";
let lines = fs.readFileSync(p, "utf8").split("\n");
// The apostrophe in "What's" inside a JS string breaks parsing: lines 64-65
// Replace whole block with ternary-free safe version
lines.splice(62, 4,
  '  const ev0 = upcoming[0];',
  '  const cards2 = [',
  '    { eyebrow: "Upcoming Event", title: ev0 ? ev0.title : "None yet", href: "/events", cta: "View details" },',
  '    { eyebrow: "Next Workshop", title: nextW ? nextW.title : "None yet", href: "/workshops", cta: "Open workshops" },',
  '  ];'
);
fs.writeFileSync(p, lines.join("\n"));
console.log("fixed apostrophe");
