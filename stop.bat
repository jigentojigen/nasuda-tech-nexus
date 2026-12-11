@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

title NASUDA TECH NEXUS - Stop Server

set "NASUDA_START_BAT=%~dp0start.bat"

powershell -NoProfile -Command "$target=$env:NASUDA_START_BAT; $pattern='^\s*(?:\x22[^\x22]+\x22|\S+)\s+/c\s+\x22{1,2}'+[regex]::Escape($target)+'\x22(?:\s|\x22)*$'; $p=@(Get-CimInstance Win32_Process -Filter 'Name = ''cmd.exe''' -ErrorAction Stop | Where-Object { $_.CommandLine -match $pattern }); if($p.Count -eq 0){Write-Host '[INFO] No matching server session found.'; exit 0}; if($p.Count -ne 1){Write-Host '[ERROR] Multiple matching sessions. Stop cancelled.'; exit 1}; $id=$p[0].ProcessId; $current=Get-CimInstance Win32_Process -Filter ('ProcessId = '+$id); if(-not $current -or $current.CreationDate -ne $p[0].CreationDate -or $current.CommandLine -ne $p[0].CommandLine){Write-Host '[ERROR] Process identity changed. Stop cancelled.'; exit 1}; & taskkill.exe /PID $id /T /F; exit $LASTEXITCODE"

set "RESULT=%ERRORLEVEL%"

echo.
if "%RESULT%"=="0" (
    echo Stop command completed.
) else (
    echo Stop command failed or was cancelled.
)

pause
exit /b %RESULT%