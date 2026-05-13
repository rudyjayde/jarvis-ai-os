# ============================================================
#  JARVIS - Windows Startup Script
# ============================================================
$ROOT = Split-Path -Parent $PSScriptRoot

Write-Host ""
Write-Host "  ___  ___  ____  _  _  __  ____" -ForegroundColor Cyan
Write-Host " (_  )/ __)( ___)( \/ )(_  )( ___)" -ForegroundColor Cyan
Write-Host "  / /( (__  )__)  \  /  / /  )__)" -ForegroundColor Cyan
Write-Host " (___)\___)(____)  \/  (__) (____)  v2.0" -ForegroundColor Cyan
Write-Host ""

# ── Start backend ──────────────────────────────────────────
Write-Host "[1/2] Starting backend..." -ForegroundColor Yellow
$backendProc = Start-Process -FilePath "cmd" `
    -ArgumentList "/c cd `"$ROOT\backend`" && venv\Scripts\activate && uvicorn app.main:app --host 0.0.0.0 --port 8000" `
    -PassThru -WindowStyle Minimized

# ── Wait for backend to be ready ───────────────────────────
Write-Host "      Waiting for backend (port 8000)..." -ForegroundColor Gray
$maxWait = 30  # seconds
$waited  = 0
do {
    Start-Sleep -Seconds 1
    $waited++
    try {
        $null = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        break
    } catch { }
} while ($waited -lt $maxWait)

if ($waited -ge $maxWait) {
    Write-Host "      Backend did not respond in time — continuing anyway." -ForegroundColor DarkYellow
} else {
    Write-Host "      Backend ready in ${waited}s." -ForegroundColor Green
}

# ── Start frontend ─────────────────────────────────────────
Write-Host "[2/2] Starting frontend..." -ForegroundColor Yellow
$frontendProc = Start-Process -FilePath "cmd" `
    -ArgumentList "/c cd `"$ROOT\frontend`" && npm run dev" `
    -PassThru -WindowStyle Minimized

# ── Wait for Vite dev server ───────────────────────────────
Write-Host "      Waiting for frontend (port 5173)..." -ForegroundColor Gray
$waited = 0
do {
    Start-Sleep -Seconds 1
    $waited++
    try {
        $null = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        break
    } catch { }
} while ($waited -lt 30)

# ── Open browser ───────────────────────────────────────────
Write-Host ""
Write-Host "  JARVIS ONLINE" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor Cyan
Write-Host "  API Docs : http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Start-Process "http://localhost:5173"

# ── Keep alive (Ctrl+C stops both processes) ───────────────
Write-Host "  Press Ctrl+C to stop JARVIS." -ForegroundColor Gray
Write-Host ""
try {
    while ($true) { Start-Sleep -Seconds 60 }
} finally {
    Write-Host "Stopping JARVIS..." -ForegroundColor Yellow
    Stop-Process -Id $backendProc.Id  -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
    Write-Host "JARVIS offline." -ForegroundColor DarkGray
}
