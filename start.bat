@echo off
title JIIVA's CHATBOT - Science Expo 2026
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
  if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
  ) else (
    echo [ERROR] Node.js was not found. Please install Node.js LTS from https://nodejs.org
    pause
    exit /b 1
  )
)

if not exist "node_modules\" (
  echo Installing dependencies for the first time...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo Opening http://localhost:3000 in your default browser...
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" "http://localhost:3000""

echo Starting JIIVA's CHATBOT server...
call npm start
pause
