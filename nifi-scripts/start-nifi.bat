@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Start Script
REM Description: Automatically builds (if needed) and starts NiFi
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_BUILD_DIR=%PROJECT_ROOT%\nifi-build"
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Start Script
echo ================================================================================
echo.

REM ============================================================================
REM Step 1: Check if NiFi is already built
REM ============================================================================
echo [1/6] Checking if NiFi is built...

if not exist "%NIFI_ASSEMBLY_DIR%" (
    echo [INFO] NiFi not built yet. Starting build process...
    goto :build_nifi
)

REM Check for nifi-*-bin directory
set NIFI_FOUND=false
for /d %%d in ("%NIFI_ASSEMBLY_DIR%\nifi-*-bin") do (
    set NIFI_FOUND=true
    set "NIFI_BIN_DIR=%%d"
)

if "%NIFI_FOUND%"=="false" (
    echo [INFO] NiFi build not found. Starting build process...
    goto :build_nifi
)

echo [OK] NiFi build found at: %NIFI_BIN_DIR%
goto :find_nifi_dir

:build_nifi
echo.
echo ================================================================================
echo Building NiFi (this will take ~10 minutes)...
echo ================================================================================
cd "%NIFI_BUILD_DIR%"
call build.bat --skip-tests
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Build failed! Please check the logs.
    exit /b 1
)
echo [OK] Build completed successfully
echo.

REM ============================================================================
REM Step 2: Find NiFi installation directory
REM ============================================================================
:find_nifi_dir
echo [2/6] Locating NiFi installation...

for /d %%d in ("%NIFI_ASSEMBLY_DIR%\nifi-*-bin") do (
    set "NIFI_BIN_DIR=%%d"
)

REM Find the actual nifi-* directory inside
for /d %%d in ("%NIFI_BIN_DIR%\nifi-*") do (
    set "NIFI_HOME=%%d"
)

if not exist "%NIFI_HOME%\bin\nifi.cmd" (
    echo [ERROR] NiFi installation not found!
    echo [ERROR] Expected: %NIFI_HOME%\bin\nifi.cmd
    exit /b 1
)

echo [OK] NiFi found at: %NIFI_HOME%
echo.

REM ============================================================================
REM Step 3: Check if NiFi is already running
REM ============================================================================
echo [3/6] Checking if NiFi is already running...

cd "%NIFI_HOME%"
call bin\nifi.cmd status >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [WARN] NiFi is already running!
    echo.
    call bin\nifi.cmd status
    echo.
    choice /C YN /M "Do you want to restart NiFi"
    if errorlevel 2 (
        echo [INFO] Keeping NiFi running. Opening browser...
        goto :open_browser
    )
    echo [INFO] Stopping NiFi...
    call bin\nifi.cmd stop
    ping 127.0.0.1 -n 6 >nul 2>&1
)

echo [OK] NiFi is not running
echo.

REM ============================================================================
REM Step 4: Start NiFi
REM ============================================================================
echo [4/6] Starting NiFi...
echo [INFO] This may take 1-2 minutes...
echo.

call bin\nifi.cmd start

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to start NiFi!
    exit /b 1
)

echo [OK] NiFi start command issued
echo.

REM ============================================================================
REM Step 5: Wait for NiFi to start
REM ============================================================================
echo [5/6] Waiting for NiFi to start (checking logs)...
echo.

set WAIT_COUNT=0
set MAX_WAIT=60

:wait_loop
if %WAIT_COUNT% geq %MAX_WAIT% (
    echo [WARN] NiFi is taking longer than expected to start
    echo [WARN] Check logs at: %NIFI_HOME%\logs\nifi-app.log
    goto :show_credentials
)

ping 127.0.0.1 -n 3 >nul 2>&1

REM Check if application has started
findstr /C:"JettyServer NiFi has started" "%NIFI_HOME%\logs\nifi-app*.log" >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [OK] NiFi has started successfully!
    goto :show_credentials
)

set /a WAIT_COUNT+=1
echo [INFO] Still waiting... (%WAIT_COUNT%/%MAX_WAIT%)
goto :wait_loop

REM ============================================================================
REM Step 6: Show credentials and open browser
REM ============================================================================
:show_credentials
echo.
echo [6/6] Retrieving credentials...
echo.
echo ================================================================================
echo   NiFi Credentials
echo ================================================================================

findstr /C:"Generated Username" "%NIFI_HOME%\logs\nifi-app*.log" 2>nul
if %ERRORLEVEL% equ 0 (
    findstr /C:"Generated Password" "%NIFI_HOME%\logs\nifi-app*.log" 2>nul
) else (
    echo [INFO] No auto-generated credentials found.
    echo [INFO] You may have set custom credentials previously.
    echo [INFO] To set new credentials, run:
    echo        cd "%NIFI_HOME%"
    echo        bin\nifi.cmd set-single-user-credentials admin YourPassword
)

echo ================================================================================
echo.

:open_browser
echo [INFO] NiFi URL: https://localhost:8443/nifi
echo.
choice /C YN /M "Open browser now"
if errorlevel 2 goto :end

echo [INFO] Opening browser...
start https://localhost:8443/nifi

:end
echo.
echo ================================================================================
echo   NiFi is running!
echo ================================================================================
echo.
echo Useful commands:
echo   Status:       cd "%NIFI_HOME%" ^&^& bin\nifi.cmd status
echo   Stop:         cd "%NIFI_HOME%" ^&^& bin\nifi.cmd stop
echo   Logs:         type "%NIFI_HOME%\logs\nifi-app.log"
echo   Or use:       cd nifi-scripts
echo                 status-nifi.bat
echo                 stop-nifi.bat
echo                 logs-nifi.bat
echo.
echo ================================================================================

endlocal
exit /b 0
