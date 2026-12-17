@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or newer from nodejs.org, then open START_GAME again.
  pause
  exit /b 1
)
if not exist node_modules\ws\index.js (
  call npm ci --omit=dev
  if errorlevel 1 goto failed
)
node launcher.cjs
if not errorlevel 1 exit /b 0
:failed
echo Skybound could not start. See README.md.
pause
