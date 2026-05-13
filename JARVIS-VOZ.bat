@echo off
title JARVIS Voice Assistant
cd /d "%~dp0backend"

echo.
echo  JARVIS Voice Assistant
echo  ----------------------
echo  Iniciando...
echo.

venv\Scripts\python.exe jarvis_voice.py

pause
