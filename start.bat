@echo off
title A2Z Mobile Skardu - Local Server
echo ================================================================
echo        A2Z Mobile Skardu - Starting Local Web Application
echo ================================================================
echo.

if not exist node_modules (
  echo [1/2] Installing dependencies... This only happens on first launch.
  call npm install --legacy-peer-deps
  if errorlevel 1 (
    echo.
    echo [Warning] npm install had an issue. Trying pre-compiled standalone preview...
    if exist preview.py (
      python preview.py
      goto end
    )
  )
)

echo [2/2] Launching development server on http://localhost:3000...
start http://localhost:3000
call npm run dev

:end
pause
