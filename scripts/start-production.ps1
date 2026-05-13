# ============================================================
#  JARVIS - Production Start (backend only, serves everything)
# ============================================================
$ROOT = Split-Path -Parent $PSScriptRoot

# Check frontend was built
if (-not (Test-Path "$ROOT\frontend\dist\index.html")) {
    Write-Host "Frontend not built yet. Running build first..." -ForegroundColor Yellow
    & "$ROOT\scripts\build-production.ps1"
}

Write-Host "Starting JARVIS..." -ForegroundColor Cyan

# Start backend (it serves the frontend too)
Set-Location "$ROOT\backend"
& "venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
