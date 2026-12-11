@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

title NASUDA TECH NEXUS - Development Server

echo ========================================
echo NASUDA TECH NEXUS
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed.
    pause
    exit /b 1
)

if not exist "node_modules\.bin\vite.cmd" (
    echo [ERROR] Run npm ci before starting.
    pause
    exit /b 1
)

call npm.cmd run dev
set "RESULT=%ERRORLEVEL%"

echo.
echo Server session ended.
pause
exit /b %RESULT%