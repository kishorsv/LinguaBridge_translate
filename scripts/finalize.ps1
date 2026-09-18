# Finalize: apply the cinematic background, clean production build, restart dev.
$ErrorActionPreference = 'Continue'
$root = 'C:\Users\kisho\OneDrive\Desktop\commenty'
Set-Location $root
$out = Join-Path $root 'finalize-out.txt'

function W($m) { $m | Out-File -FilePath $out -Encoding UTF8 -Append }

"=== FINALIZE $(Get-Date -Format s) ===" | Out-File -FilePath $out -Encoding UTF8

# 1. apply the cinematic preset (needs the running server + seeded admin)
W "--- applying 'cinematic' preset ---"
$set = & node scripts/set_background.mjs preset cinematic 2>&1 | Out-String
W $set

try {
  $s = Invoke-RestMethod -Uri 'http://localhost:3000/api/site' -TimeoutSec 15
  W "live preset now = $($s.backgroundPreset)"
} catch { W "preset probe failed: $($_.Exception.Message)" }

# 2. stop the dev server so the build can own .next
W ""
W "--- stopping dev server ---"
$pids = (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique
foreach ($p in $pids) { try { Stop-Process -Id $p -Force -ErrorAction Stop; W "stopped pid $p" } catch { W "could not stop ${p}: $($_.Exception.Message)" } }
Start-Sleep -Seconds 4

# 3. clean .next + production build
W ""
W "--- clean production build ---"
Remove-Item (Join-Path $root '.next') -Recurse -Force -ErrorAction SilentlyContinue
$t0 = Get-Date
& node node_modules/next/dist/bin/next build *> (Join-Path $root 'build-final.log')
$code = $LASTEXITCODE
$secs = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
W "build exit code = $code (took ${secs}s)"

$bl = Get-Content (Join-Path $root 'build-final.log') -Raw -ErrorAction SilentlyContinue
$bl = $bl -replace "`e\[[0-9;]*[A-Za-z]", ''
($bl -split "`n" | Where-Object { $_ -match 'Compiled|Generating static pages|error|Error|warn|Failed|✓|✗' }) |
  Select-Object -First 25 | ForEach-Object { W ("  " + $_.TrimEnd()) }

# 4. restart the dev server
W ""
W "--- restarting dev server ---"
Start-Process -FilePath 'node' `
  -ArgumentList 'node_modules/next/dist/bin/next', 'dev' `
  -WorkingDirectory $root -WindowStyle Hidden `
  -RedirectStandardOutput (Join-Path $root 'finaldev.log') `
  -RedirectStandardError  (Join-Path $root 'finaldev-err.log')

for ($i = 1; $i -le 30; $i++) {
  Start-Sleep -Seconds 2
  if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { break }
}
W "dev listening after $($i*2)s"

# 5. confirm everything
W ""
W "--- post-restart probes ---"
foreach ($u in @('/', '/api/site', '/events', '/workshops', '/hackathons', '/coding', '/tech-talks',
                '/members', '/leaderboard', '/projects', '/resources', '/dashboard', '/admin/settings')) {
  try {
    $r = Invoke-WebRequest -Uri ("http://localhost:3000" + $u) -UseBasicParsing -TimeoutSec 25 -ErrorAction Stop
    W "  $u -> $($r.StatusCode)"
  } catch { W "  $u -> ERROR $($_.Exception.Message)" }
}
try {
  $s = Invoke-RestMethod -Uri 'http://localhost:3000/api/site' -TimeoutSec 15
  W "FINAL live preset = $($s.backgroundPreset) | media = '$($s.backgroundUrl)' ($($s.backgroundType))"
} catch { W "final preset probe failed: $($_.Exception.Message)" }

$errLen = 0
if (Test-Path (Join-Path $root 'finaldev-err.log')) { $errLen = (Get-Item (Join-Path $root 'finaldev-err.log')).Length }
W "dev stderr size = $errLen bytes (0 is ideal)"

W ""
W "=== FINALIZE COMPLETE ==="