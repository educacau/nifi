@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Credentials Manager
REM Description: View or set NiFi credentials
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Credentials Manager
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
if %ERRORLEVEL% equ 0 (
    echo [WARN] NiFi is currently RUNNING
    echo [WARN] To change credentials, you must stop NiFi first
    echo.
    choice /C YN /M "Stop NiFi now"
    if errorlevel 2 (
        echo [INFO] Operation cancelled
        goto :view_only
    )
    echo [INFO] Stopping NiFi...
    call bin\nifi.cmd stop
    ping 127.0.0.1 -n 6 >nul 2>&1
)

:menu
echo.
echo ================================================================================
echo Select an option:
echo   [1] View current credentials (from logs)
echo   [2] Set new credentials
echo   [3] Exit
echo.
choice /C 123 /N /M "Select option (1-3): "
set MENU_CHOICE=%ERRORLEVEL%

if %MENU_CHOICE%==1 goto :view_credentials
if %MENU_CHOICE%==2 goto :set_credentials
if %MENU_CHOICE%==3 goto :end

:view_only
echo.
echo ================================================================================
:view_credentials
echo.
echo [INFO] Current Credentials (from logs):
echo ================================================================================

if not exist "%NIFI_HOME%\logs\nifi-app*.log" (
    echo [INFO] No log files found yet
    echo [INFO] Credentials will be generated on first startup
    goto :menu
)

echo.
findstr /C:"Generated Username" "%NIFI_HOME%\logs\nifi-app*.log" 2>nul
if %ERRORLEVEL% neq 0 (
    echo [INFO] No auto-generated credentials found in logs
    echo [INFO] Either:
    echo   - Custom credentials were set manually
    echo   - NiFi hasn't been started yet
) else (
    findstr /C:"Generated Password" "%NIFI_HOME%\logs\nifi-app*.log" 2>nul
)

echo.
echo ================================================================================
goto :menu

:set_credentials
echo.
echo ================================================================================
echo   Set New Credentials
echo ================================================================================
echo.
echo [INFO] Enter new credentials for NiFi
echo [INFO] Username and password will be set for single-user authentication
echo.

set /p NEW_USERNAME="Enter username (default: admin): "
if "%NEW_USERNAME%"=="" set NEW_USERNAME=admin

:password_input
set /p NEW_PASSWORD="Enter password (min 12 chars): "

REM Validate password length
set PASSWORD_LENGTH=0
set "PASSWORD_TEMP=%NEW_PASSWORD%"
:count_loop
if not defined PASSWORD_TEMP goto :count_done
set PASSWORD_TEMP=%PASSWORD_TEMP:~1%
set /a PASSWORD_LENGTH+=1
goto :count_loop
:count_done

if %PASSWORD_LENGTH% lss 12 (
    echo [ERROR] Password must be at least 12 characters long
    echo.
    goto :password_input
)

echo.
echo [INFO] Setting credentials...
echo   Username: %NEW_USERNAME%
echo   Password: ********
echo.

call bin\nifi.cmd set-single-user-credentials "%NEW_USERNAME%" "%NEW_PASSWORD%"

if %ERRORLEVEL% equ 0 (
    echo.
    echo ================================================================================
    echo [SUCCESS] Credentials set successfully!
    echo ================================================================================
    echo.
    echo Username: %NEW_USERNAME%
    echo Password: %NEW_PASSWORD%
    echo.
    echo [INFO] You can now start NiFi with: start-nifi.bat
    echo [INFO] Or:  cd "%NIFI_HOME%" && bin\nifi.cmd start
) else (
    echo.
    echo ================================================================================
    echo [ERROR] Failed to set credentials
    echo ================================================================================
)

echo.
goto :menu

:end
echo.
echo ================================================================================

endlocal
exit /b 0
