# Builds, starts the production preview in the background, checks the CSP header and
# /api/auth/get-session, prints any unhandled_error lines, then stops the server.
# Run:  powershell -ExecutionPolicy Bypass -File scripts\preview-check.ps1
bun run build | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed. Run 'bun run build' to see why."; exit 1 }

$out = Join-Path $env:TEMP "careerlens-preview.out.txt"
$err = Join-Path $env:TEMP "careerlens-preview.err.txt"
Remove-Item $out, $err -ErrorAction SilentlyContinue
# cmd /c works whether bun is an .exe or a .cmd/.ps1 shim.
$p = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "bun run preview" -PassThru -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err
try {
  $up = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 750
    try { Invoke-WebRequest http://localhost:4173/ -UseBasicParsing -TimeoutSec 3 | Out-Null; $up = $true; break } catch { }
  }
  if (-not $up) { Write-Host "Preview did not start. Log:"; Get-Content $out, $err -ErrorAction SilentlyContinue; exit 1 }

  $root = Invoke-WebRequest http://localhost:4173/ -UseBasicParsing
  Write-Host ("CSP: " + $root.Headers["Content-Security-Policy"])
  try {
    $s = Invoke-WebRequest http://localhost:4173/api/auth/get-session -UseBasicParsing
    Write-Host ("get-session: " + $s.StatusCode)
  } catch {
    Write-Host ("get-session: " + $_.Exception.Response.StatusCode.value__)
  }
  Start-Sleep -Seconds 1
  Write-Host "--- unhandled_error lines ---"
  Get-Content $out, $err -ErrorAction SilentlyContinue | Select-String "unhandled_error"
} finally {
  if ($p) { taskkill /PID $p.Id /T /F | Out-Null }
}