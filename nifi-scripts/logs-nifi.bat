@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Logs Viewer
REM Description: View NiFi logs in real-time or full
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Log Viewer
echo ================================================================================
echo.

REM Find NiFi installation
for /d %%d in ("%NIFI_ASSEMBLY_DIR%\nifi-*-bin\nifi-*") do (
    set "NIFI_HOME=%%d"
)

if not exist "%NIFI_HOME%\logs" (
    echo [ERROR] NiFi logs directory not found!
    echo [ERROR] Please start NiFi first using: start-nifi.bat
    exit /b 1
)

REM Find the most recent log file
for /f "delims=" %%a in ('dir /b /o-d "%NIFI_HOME%\logs\nifi-app*.log" 2^>nul') do (
    set "LOGFILE=%%a"
    goto :log_found
)

echo [ERROR] No log files found!
exit /b 1

:log_found
set "LOGPATH=%NIFI_HOME%\logs\%LOGFILE%"

echo [INFO] Log file: %LOGFILE%
echo [INFO] Location: %LOGPATH%
echo.
echo ================================================================================
echo.
echo Choose viewing mode:
echo   [1] Real-time (tail -f style) - Press Ctrl+C to exit
echo   [2] Last 50 lines
echo   [3] Last 100 lines
echo   [4] Full log
echo   [5] Search for errors
echo   [6] Search for warnings
echo   [7] Open in Notepad
echo.
choice /C 1234567 /N /M "Select option (1-7): "
set CHOICE=%ERRORLEVEL%

echo.
echo ================================================================================
echo.

if %CHOICE%==1 (
    echo [INFO] Showing real-time logs (Press Ctrl+C to stop)...
    echo.
    powershell -Command "Get-Content '%LOGPATH%' -Wait -Tail 20"
    goto :end
)

if %CHOICE%==2 (
    echo [INFO] Last 50 lines:
    echo.
    powershell -Command "Get-Content '%LOGPATH%' -Tail 50"
    goto :end
)

if %CHOICE%==3 (
    echo [INFO] Last 100 lines:
    echo.
    powershell -Command "Get-Content '%LOGPATH%' -Tail 100"
    goto :end
)

if %CHOICE%==4 (
    echo [INFO] Full log:
    echo.
    type "%LOGPATH%"
    goto :end
)

if %CHOICE%==5 (
    echo [INFO] Searching for ERROR messages:
    echo.
    findstr /I /C:"ERROR" "%LOGPATH%"
    if %ERRORLEVEL% neq 0 (
        echo [INFO] No errors found in log file
    )
    goto :end
)

if %CHOICE%==6 (
    echo [INFO] Searching for WARN messages:
    echo.
    findstr /I /C:"WARN" "%LOGPATH%"
    if %ERRORLEVEL% neq 0 (
        echo [INFO] No warnings found in log file
    )
    goto :end
)

if %CHOICE%==7 (
    echo [INFO] Opening in Notepad...
    start notepad "%LOGPATH%"
    goto :end
)

:end
echo.
echo ================================================================================

endlocal
exit /b 0
