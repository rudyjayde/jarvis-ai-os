@echo off
title JARVIS
cd /d "%~dp0backend"

REM Check if frontend is built
if not exist "..\frontend\dist\index.html" (
    echo Building frontend for first time...
    cd /d "%~dp0frontend"
    call npm install --silent
    call npm run build
    cd /d "%~dp0backend"
)

REM Start backend silently and open browser
start "" /min cmd /c "venv\Scripts\activate && uvicorn app.main:app --host 0.0.0.0 --port 8000"

REM Wait for backend to be ready then open browser
timeout /t 4 /nobreak >nul
start "" "http://localhost:8000"
