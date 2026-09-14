import { execSync } from 'child_process';
const urls = ['/','/events','/workshops','/hackathons','/coding','/tech-talks','/gaming','/projects','/resources','/leaderboard','/ai-tools','/career','/search','/members','/mentorship','/contact','/about','/outcomes','/social-impact','/announcements','/calendar','/dashboard','/admin','/register','/login','/sitemap.xml','/robots.txt','/verify/CERT-2026-001','/member/usr_arjun','/events/evt_1'];
let ok=0, fail=0;
for (const u of urls) {
  try {
    const s = execSync('curl.exe -s -o NUL -w "%{http_code}" http://localhost:3000' + u).toString().trim();
    if (s === '200') { ok++; }
    else { fail++; console.log('NON-200', u, s); }
  } catch (e) { fail++; console.log('ERR', u, e.message.split('\n')[0]); }
}
console.log('PASS:', ok, 'FAIL:', fail, 'TOTAL:', urls.length);
