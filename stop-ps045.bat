@echo off
title Stop All Aegis Services (PS045)
color 0C
echo ===================================================================
echo   STOPPING ALL AEGIS SERVICES (Ports 8761, 8000-8005, 5173)
echo ===================================================================
echo.

setlocal enabledelayedexpansion
set PORTS=8761 8000 8001 8002 8003 8004 8005 5173

for %%P in (%PORTS%) do (
    echo Checking port %%P...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%P "') do (
        set PID=%%a
        if not "!PID!"=="" if not "!PID!"=="0" (
            echo Terminating process !PID! on port %%P...
            taskkill /F /PID !PID! >nul 2>&1
        )
    )
)

echo.
echo All Aegis services stopped successfully!
echo.
pause
