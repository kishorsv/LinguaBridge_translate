// Removes transient verification artifacts from the repo root.
// Keeps: reusable scripts in /scripts, screenshots in /browser-shots, and package files.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const KEEP = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'README.md']);

// Files that are transient output from verification runs.
const junk = [
  'benchafter.txt', 'build2-clean.txt', 'build2-key.txt', 'build3-clean.txt', 'build3-key.txt',
  'cinemabg-out.txt', 'cinemabg2-out.txt', 'cinemabg3-out.txt', 'cinemabg4-out.txt',
  'final-regression.txt', 'final-tsc.txt', 'finalize-out.txt', 'gate-out.txt', 'gate-regression.txt',
  'gate-tsc.txt', 'probe-adaptive.txt', 'probe-final.txt', 'regression-final.txt',
  'regression-final2.txt', 'regression-final2.err', 'settings-probe.txt', 'shots-list.txt',
  'status3.txt', 'verifyafter.txt', 'verifyafter2.txt', 'verifyafter3.txt', 'verifyafter4.txt',
  'verifyafter5.txt', 'verifyafter6.txt', 'verifyfinal.err', 'verify-cinematic-final.txt',
  'probe.txt', 'live.txt', 'live2.txt', 'ev.txt', 'navbar-mid.txt', 'browser.log',
];

let removed = 0;
for (const f of junk) {
  if (KEEP.has(f)) continue;
  const p = path.join(root, f);
  try {
    if (fs.existsSync(p)) { fs.unlinkSync(p); removed++; }
  } catch { /* locked file — skip */ }
}

// Report leftover top-level artifacts so nothing silently accumulates.
const leftover = fs.readdirSync(root, { withFileTypes: true })
  .filter((e) => e.isFile() && /\.(txt|log|err)$/i.test(e.name))
  .map((e) => e.name);

console.log(`removed ${removed} artifact(s)`);
console.log(leftover.length ? `leftover (locked/in-use): ${leftover.join(', ')}` : 'no leftover artifacts');
