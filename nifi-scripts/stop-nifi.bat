@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Stop Script
REM Description: Stops NiFi gracefully
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Stop Script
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

REM Check if NiFi is running
cd "%NIFI_HOME%"
call bin\nifi.cmd status >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [WARN] NiFi is not running
    exit /b 0
)

echo [INFO] NiFi is running. Stopping...
echo.

call bin\nifi.cmd stop

if %ERRORLEVEL% equ 0 (
    echo.
    echo ================================================================================
    echo [SUCCESS] NiFi stopped successfully
    echo ================================================================================
) else (
    echo.
    echo ================================================================================
    echo [ERROR] Failed to stop NiFi
    echo ================================================================================
    exit /b 1
)

endlocal
exit /b 0
