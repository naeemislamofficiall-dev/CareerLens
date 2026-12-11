# Starts the dev server in the background, runs both smoke tests against it, then stops it.
# Run:  powershell -ExecutionPolicy Bypass -File scripts\smoke-all.ps1
$out = Join-Path $env:TEMP "careerlens-dev.out.txt"
$err = Join-Path $env:TEMP "careerlens-dev.err.txt"
Remove-Item $out, $err -ErrorAction SilentlyContinue
# cmd /c works whether bun is an .exe or a .cmd/.ps1 shim.
$p = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "bun run dev" -PassThru -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err
$failed = 0
try {
  $up = $false
  for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 750
    try { Invoke-WebRequest http://localhost:5173/ -UseBasicParsing -TimeoutSec 3 | Out-Null; $up = $true; break } catch { }
  }
  if (-not $up) { Write-Host "Dev server did not start. Log:"; Get-Content $out, $err -ErrorAction SilentlyContinue; exit 1 }

  Write-Host "=== smoke:security ==="
  bun run smoke:security
  if ($LASTEXITCODE -ne 0) { $failed += 1 }

  Write-Host "=== smoke-idor ==="
  bun scripts/smoke-idor.ts
  if ($LASTEXITCODE -ne 0) { $failed += 1 }
} finally {
  if ($failed -gt 0) {
    Write-Host "--- dev server error lines ---"
    Get-Content $out, $err -ErrorAction SilentlyContinue | Select-String "error|Error" | Select-Object -Last 15
  }
  if ($p) { taskkill /PID $p.Id /T /F | Out-Null }
}
if ($failed -gt 0) { Write-Host "$failed smoke test(s) failed."; exit 1 }
Write-Host "Both smoke tests passed."