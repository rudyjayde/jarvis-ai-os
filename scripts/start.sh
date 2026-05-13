#!/bin/bash
# ============================================================
#  JARVIS - Linux/Mac Startup Script
# ============================================================
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "Starting JARVIS..."

# Backend
cd "$ROOT/backend"
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "  ✓ Backend started (PID: $BACKEND_PID)"

sleep 2

# Frontend
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!
echo "  ✓ Frontend started (PID: $FRONTEND_PID)"

sleep 2
echo ""
echo "  JARVIS is running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "  Press Ctrl+C to stop..."

cleanup() {
    echo ""
    echo "Stopping JARVIS..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup INT TERM
wait
