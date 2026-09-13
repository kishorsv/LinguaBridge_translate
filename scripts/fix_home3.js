const fs = require("fs");
const p = "app/page.tsx";
let lines = fs.readFileSync(p, "utf8").split("\n");
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("text-xs text-muted") && lines[i].includes("{e.date}")) {
    lines[i] = '              <article key={e.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><p className="chip">{e.category}</p><h3 className="mt-2 font-semibold">{e.title}</h3><p className="mt-1 text-xs text-muted">{e.date} - {e.time} - {e.venue}</p><div className="mt-3 flex gap-2"><Link href={`/events/${e.id}`} className="btn-ghost !px-3 !py-1.5 !text-xs">Details</Link><Link href={`/events/${e.id}`} className="btn-primary !px-3 !py-1.5 !text-xs">Register</Link></div></article>))}';
  }
}
fs.writeFileSync(p, lines.join("\n"));
console.log("patched meta line");
