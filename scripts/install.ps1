# ============================================================
#  JARVIS - Windows Installation Script
#  Run as: .\scripts\install.ps1
# ============================================================
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ROOT = Split-Path -Parent $PSScriptRoot

Write-Host ""
Write-Host "  ██╗ █████╗ ██████╗ ██╗   ██╗██╗███████╗" -ForegroundColor Cyan
Write-Host "  ██║██╔══██╗██╔══██╗██║   ██║██║██╔════╝" -ForegroundColor Cyan
Write-Host "  ██║███████║██████╔╝██║   ██║██║███████╗" -ForegroundColor Cyan
Write-Host "  ██║██╔══██║██╔══██╗╚██╗ ██╔╝██║╚════██║" -ForegroundColor Cyan
Write-Host "  ██║██║  ██║██║  ██║ ╚████╔╝ ██║███████║" -ForegroundColor Cyan
Write-Host "  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚══════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "  INSTALLATION SCRIPT v2.0" -ForegroundColor White
Write-Host ""

# ── Check Python ─────────────────────────────────────────────
Write-Host "[1/5] Checking Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "  ✓ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Python not found. Install Python 3.11+ from https://python.org" -ForegroundColor Red
    exit 1
}

# ── Check Node.js ─────────────────────────────────────────────
Write-Host "[2/5] Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  ✓ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js not found. Install Node.js 18+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# ── Backend setup ─────────────────────────────────────────────
Write-Host "[3/5] Setting up backend..." -ForegroundColor Yellow
Set-Location "$ROOT\backend"

if (-not (Test-Path "venv")) {
    Write-Host "  Creating virtual environment..." -ForegroundColor Gray
    python -m venv venv
}

Write-Host "  Installing Python dependencies..." -ForegroundColor Gray
.\venv\Scripts\pip install -r requirements.txt --quiet

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "  ✓ Created backend/.env from template" -ForegroundColor Green
    Write-Host "  ⚠  Edit backend/.env with your API keys!" -ForegroundColor Yellow
}

New-Item -ItemType Directory -Force -Path "logs" | Out-Null
New-Item -ItemType Directory -Force -Path "data" | Out-Null
Write-Host "  ✓ Backend ready" -ForegroundColor Green

# ── Frontend setup ─────────────────────────────────────────────
Write-Host "[4/5] Setting up frontend..." -ForegroundColor Yellow
Set-Location "$ROOT\frontend"
Write-Host "  Installing Node dependencies..." -ForegroundColor Gray
npm install --legacy-peer-deps --silent

if (-not (Test-Path ".env")) {
    $envContent = @"
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
"@
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "  ✓ Created frontend/.env" -ForegroundColor Green
}
Write-Host "  ✓ Frontend ready" -ForegroundColor Green

# ── Summary ───────────────────────────────────────────────────
Write-Host "[5/5] Installation complete!" -ForegroundColor Green
Write-Host ""
Write-Host "─────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host "  NEXT STEPS:" -ForegroundColor White
Write-Host ""
Write-Host "  1. Edit backend\.env with your config:" -ForegroundColor Gray
Write-Host "     - OWNER_NAME, ADMIN_PASSWORD" -ForegroundColor Gray
Write-Host "     - DATABASE_URL (PostgreSQL)" -ForegroundColor Gray
Write-Host "     - ANTHROPIC_API_KEY (or OPENAI_API_KEY)" -ForegroundColor Gray
Write-Host "     - WEATHER_API_KEY (optional)" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Create PostgreSQL database:" -ForegroundColor Gray
Write-Host "     createdb jarvis_db" -ForegroundColor Cyan
Write-Host ""
Write-Host "  3. Start JARVIS:" -ForegroundColor Gray
Write-Host "     .\scripts\start.ps1" -ForegroundColor Cyan
Write-Host "─────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""

Set-Location $ROOT
