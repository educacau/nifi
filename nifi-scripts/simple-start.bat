@echo off
setlocal enabledelayedexpansion

echo ================================================================================
echo   Simple NiFi Start Script (Testing)
echo ================================================================================
echo.

set "NIFI_HOME=C:\Projetos\nifi-2.6.0\nifi-assembly\target\nifi-2.6.0-bin\nifi-2.6.0"

echo [1] Checking NiFi status...
cd "%NIFI_HOME%"
call bin\nifi.cmd status
if %ERRORLEVEL% equ 0 (
    echo [INFO] NiFi is already running
    goto :end
)

echo.
echo [2] Starting NiFi...
call bin\nifi.cmd start

echo.
echo [3] Waiting 10 seconds...
ping 127.0.0.1 -n 11 >nul 2>&1

echo.
echo [4] Checking status again...
call bin\nifi.cmd status

echo.
echo [5] Checking for credentials in logs...
findstr /C:"Generated Username" logs\nifi-app*.log 2>nul
findstr /C:"Generated Password" logs\nifi-app*.log 2>nul

echo.
echo ================================================================================
echo Done! NiFi should be starting at: https://localhost:8443/nifi
echo ================================================================================

:end
endlocal
exit /b 0
