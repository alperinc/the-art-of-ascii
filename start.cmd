@echo off
rem Bitmap (BDFM) - Windows launcher
rem   start.cmd           development server (http://localhost:9000)
rem   start.cmd build     production build into dist\spa
rem   start.cmd preview   build, then serve dist\spa (http://localhost:4000)
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 18 or newer from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

if /i "%~1"=="build" (
  call npm run build
  goto :end
)
if /i "%~1"=="preview" (
  call npm run build
  if errorlevel 1 goto :end
  call npm run preview
  goto :end
)

call npm run dev

:end
endlocal
