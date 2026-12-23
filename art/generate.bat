@echo off
rem Makes every image again, in art/output/. The game does not change until publish.bat.
cd /d "%~dp0.."

where python >nul 2>nul
if errorlevel 1 (
  echo Python is missing. Install it from https://www.python.org, then run: python -m pip install pillow
  pause
  exit /b 1
)

python art\build.py
pause
