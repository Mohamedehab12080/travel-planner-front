@echo off
echo ========================================
echo   Travel Destination Planner
echo ========================================
echo.

REM Get the folder where this batch file is located
set "APP_DIR=%~dp0"
cd /d "%APP_DIR%"

echo Installing to: %CD%
echo.

REM Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is required!
    echo Download from: https://nodejs.org/
    echo.
    start https://nodejs.org/
    pause
    exit /b 1
)

REM Install and run
echo Installing dependencies...
call npm install --no-audit --no-fund

echo.
echo Starting application...
echo.

start http://localhost:4200
call npx ng serve --open

pause