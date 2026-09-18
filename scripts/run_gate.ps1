# Verification gate: start dev server, run regression suite, report to gate-out.txt
$ErrorActionPreference = 'Continue'
$root = 'C:\Users\kisho\OneDrive\Desktop\commenty'
Set-Location $root
$out = Join-Path $root 'gate-out.txt'

function W($m) { $m | Out-File -FilePath $out -Encoding UTF8 -Append }

"=== GATE RUN $(Get-Date -Format s) ===" | Out-File -FilePath $out -Encoding UTF8

# 1. is a server already listening on 3000?
$listening = (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) -ne $null
W "server already listening: $listening"

if (-not $listening) {
  W "starting dev server (detached)..."
  Start-Process -FilePath 'node' `
    -ArgumentList 'node_modules/next/dist/bin/next', 'dev' `
    -WorkingDirectory $root -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $root 'gatedev.log') `
    -RedirectStandardError  (Join-Path $root 'gatedev-err.log')
  # wait up to 60s for readiness
  $ready = $false
  for ($i = 1; $i -le 30; $i++) {
    Start-Sleep -Seconds 2
    if ((Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)) { $ready = $true; break }
  }
  W "server ready: $ready (after $($i*2)s)"
}

# 2. probe a few routes
foreach ($u in @('/', '/api/site', '/api/stats', '/events', '/dashboard', '/admin/settings')) {
  try {
    $r = Invoke-WebRequest -Uri ("http://localhost:3000" + $u) -UseBasicParsing -TimeoutSec 20 -ErrorAction Stop
    W "route $u -> $($r.StatusCode) ($($r.RawContentLength) bytes)"
  } catch {
    W "route $u -> ERROR $($_.Exception.Message)"
  }
}

# 3. preset currently live
try {
  $s = Invoke-RestMethod -Uri 'http://localhost:3000/api/site' -TimeoutSec 15
  W "live preset = $($s.backgroundPreset) | url = '$($s.backgroundUrl)' | type = $($s.backgroundType)"
} catch { W "preset probe failed: $($_.Exception.Message)" }

# 4. regression suite
W ""
W "=== REGRESSION SUITE ==="
$reg = & npm run test:all 2>&1 | Out-String
$reg | Out-File -FilePath (Join-Path $root 'gate-regression.txt') -Encoding UTF8
$pass = ([regex]::Matches($reg, 'ALL PASS|ALL PASSED|RESULT: ALL PASS')).Count
$fail = ([regex]::Matches($reg, 'FAIL\b|FAILED')).Count
W "ALL-PASS markers: $pass | failure markers: $fail"
W "regression tail:"
($reg -split "`n" | Select-Object -Last 12) | ForEach-Object { W "  $_" }

W ""
W "=== GATE COMPLETE ==="