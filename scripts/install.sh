#!/bin/bash
# ============================================================
#  JARVIS - Linux/Mac Installation Script
# ============================================================
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo ""
echo "  JARVIS v2.0 - Installation"
echo "  ================================"
echo ""

# Check Python
echo "[1/5] Checking Python..."
if command -v python3 &>/dev/null; then
    PYTHON_VER=$(python3 --version)
    echo "  ✓ $PYTHON_VER"
else
    echo "  ✗ Python 3 not found. Install Python 3.11+"
    exit 1
fi

# Check Node
echo "[2/5] Checking Node.js..."
if command -v node &>/dev/null; then
    echo "  ✓ Node $(node --version)"
else
    echo "  ✗ Node.js not found. Install Node 18+"
    exit 1
fi

# Backend
echo "[3/5] Setting up backend..."
cd "$ROOT/backend"

if [ ! -d "venv" ]; then
    echo "  Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "  ✓ Created backend/.env — edit with your API keys"
fi

mkdir -p logs data
echo "  ✓ Backend ready"

# Frontend
echo "[4/5] Setting up frontend..."
cd "$ROOT/frontend"
npm install --legacy-peer-deps --silent

if [ ! -f ".env" ]; then
    echo "VITE_API_URL=http://localhost:8000" > .env
    echo "VITE_WS_URL=ws://localhost:8000" >> .env
    echo "  ✓ Created frontend/.env"
fi
echo "  ✓ Frontend ready"

echo "[5/5] Done!"
echo ""
echo "  Next steps:"
echo "  1. Edit backend/.env with DATABASE_URL and API keys"
echo "  2. createdb jarvis_db  (or your DB name)"
echo "  3. ./scripts/start.sh"
echo ""
