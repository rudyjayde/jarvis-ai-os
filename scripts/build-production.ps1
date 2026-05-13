$ROOT = Split-Path -Parent $PSScriptRoot

Write-Host "JARVIS Production Build" -ForegroundColor Cyan

if (-not (Test-Path "$ROOT\frontend\node_modules")) {
    Write-Host "[1/3] Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location "$ROOT\frontend"
    npm install --silent
} else {
    Write-Host "[1/3] Frontend dependencies OK" -ForegroundColor Green
}

Write-Host "[2/3] Building frontend..." -ForegroundColor Yellow
Set-Location "$ROOT\frontend"
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed." -ForegroundColor Red
    exit 1
}

Write-Host "[2/3] Build complete" -ForegroundColor Green

$envPath = "$ROOT\backend\.env"
$content = Get-Content $envPath -Raw
if ($content -notmatch "PRODUCTION_MODE=true") {
    Add-Content $envPath "`nPRODUCTION_MODE=true"
}

Write-Host "[3/3] Done. Run JARVIS.bat to start." -ForegroundColor Green
