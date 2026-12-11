@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

title NASUDA TECH NEXUS - Reset Database

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed.
    pause
    exit /b 1
)

node scripts\reset.mjs
set "RESULT=%ERRORLEVEL%"

echo.
pause
exit /b %RESULT%