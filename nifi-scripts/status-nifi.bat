@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Status Script
REM Description: Shows NiFi status and connection information
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Status Check
echo ================================================================================
echo.

REM Find NiFi installation
for /d %%d in ("%NIFI_ASSEMBLY_DIR%\nifi-*-bin\nifi-*") do (
    set "NIFI_HOME=%%d"
)

if not exist "%NIFI_HOME%\bin\nifi.cmd" (
    echo [ERROR] NiFi installation not found!
    echo [ERROR] Please build NiFi first using: nifi-build\build.bat
    exit /b 1
)

echo [INFO] NiFi location: %NIFI_HOME%
echo.

REM Check status
cd "%NIFI_HOME%"
call bin\nifi.cmd status
set STATUS_CODE=%ERRORLEVEL%

echo.
echo ================================================================================

if %STATUS_CODE% equ 0 (
    echo Status: RUNNING
    echo ================================================================================
    echo.
    echo Connection Information:
    echo   URL:  https://localhost:8443/nifi
    echo   Port: 8443 (default)
    echo.
    echo Process Information:
    for /f "tokens=2" %%a in ('tasklist /FI "IMAGENAME eq java.exe" /FO CSV /NH ^| find "java.exe"') do (
        echo   PID:  %%a
    )
    echo.
    echo Logs:
    echo   Location: %NIFI_HOME%\logs\
    echo   Main log: nifi-app.log
    echo.
    echo Quick Actions:
    echo   View logs:  logs-nifi.bat
    echo   Stop NiFi:  stop-nifi.bat
    echo   Open browser: start https://localhost:8443/nifi
) else (
    echo Status: NOT RUNNING
    echo ================================================================================
    echo.
    echo To start NiFi, run: start-nifi.bat
)

echo.
echo ================================================================================

endlocal
exit /b %STATUS_CODE%
