const fs = require("fs");
const p = "app/page.tsx";
let lines = fs.readFileSync(p, "utf8").split("\n");
// Replace the broken commandCards block (lines 63..65, 0-based 62..64) with clean version
lines.splice(62, 3,
  '  const cards2 = [',
  '    { eyebrow: "Upcoming Event", title: upcoming[0] ? upcoming[0].title : "None yet", href: "/events", cta: "View details" },',
  '    { eyebrow: "Next Workshop", title: nextW ? nextW.title : "None yet", href: "/workshops", cta: "Open workshops" },',
  '  ];'
);
fs.writeFileSync(p, lines.join("\n"));
console.log("fixed cards2 block");
