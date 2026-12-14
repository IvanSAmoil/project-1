@echo off
chcp 65001 >nul
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python is not installed or is not available in PATH.
  echo Install Python, then run this file again.
  pause
  exit /b 1
)

start "" "http://localhost:4173/"
python -m http.server 4173 --bind 127.0.0.1
