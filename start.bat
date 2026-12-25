@echo off
rem Starts Last Hope in its own window, in full screen. Quit in its menu, or close this window, to stop it.
cd /d "%~dp0game"

where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install the LTS version from https://nodejs.org, then try again.
  pause
  exit /b 1
)

rem Quick when nothing changed.
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo The installation failed.
  pause
  exit /b 1
)

call npm run play
if errorlevel 1 pause
