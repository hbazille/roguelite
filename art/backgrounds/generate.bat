@echo off
rem Makes a batch of space backgrounds (20 minutes by default). ComfyUI must be running.
rem Options are passed to generate.py, for example: generate.bat s2_ringed_planet --count 4
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python is missing. Install it from https://www.python.org
  pause
  exit /b 1
)

python generate.py %*
pause
