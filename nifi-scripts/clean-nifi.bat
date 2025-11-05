@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi - Clean Script
REM Description: Clean NiFi data, logs, and optionally rebuild
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "NIFI_ASSEMBLY_DIR=%PROJECT_ROOT%\nifi-assembly\target"

echo.
echo ================================================================================
echo   Apache NiFi - Clean Script
echo ================================================================================
echo.

REM Find NiFi installation
for /d %%d in ("%NIFI_ASSEMBLY_DIR%\nifi-*-bin\nifi-*") do (
    set "NIFI_HOME=%%d"
)

if not exist "%NIFI_HOME%" (
    echo [WARN] NiFi installation not found
    echo [INFO] Nothing to clean
    goto :clean_build
)

echo [INFO] NiFi location: %NIFI_HOME%
echo.

REM Check if NiFi is running
cd "%NIFI_HOME%"
call bin\nifi.cmd status >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [WARN] NiFi is currently RUNNING
    echo [WARN] NiFi must be stopped before cleaning
    echo.
    choice /C YN /M "Stop NiFi now"
    if errorlevel 2 (
        echo [INFO] Operation cancelled
        exit /b 1
    )
    echo [INFO] Stopping NiFi...
    call bin\nifi.cmd stop
    ping 127.0.0.1 -n 6 >nul 2>&1
    echo [OK] NiFi stopped
)

echo.
echo ================================================================================
echo   Select what to clean:
echo ================================================================================
echo.
echo   [1] Clean logs only
echo   [2] Clean logs and temporary data (flow file repo, content repo)
echo   [3] Clean everything including flow definitions (DESTRUCTIVE!)
echo   [4] Full rebuild (clean + rebuild NiFi from source)
echo   [5] Cancel
echo.
choice /C 12345 /N /M "Select option (1-5): "
set CLEAN_CHOICE=%ERRORLEVEL%

if %CLEAN_CHOICE%==5 (
    echo [INFO] Operation cancelled
    exit /b 0
)

echo.
echo ================================================================================

if %CLEAN_CHOICE%==1 goto :clean_logs
if %CLEAN_CHOICE%==2 goto :clean_data
if %CLEAN_CHOICE%==3 goto :clean_all
if %CLEAN_CHOICE%==4 goto :full_rebuild

:clean_logs
echo [INFO] Cleaning logs...
if exist "%NIFI_HOME%\logs" (
    del /q "%NIFI_HOME%\logs\*.*" 2>nul
    echo [OK] Logs cleaned
) else (
    echo [INFO] No logs directory found
)
goto :done

:clean_data
echo [INFO] Cleaning logs and temporary data...
if exist "%NIFI_HOME%\logs" (
    del /q "%NIFI_HOME%\logs\*.*" 2>nul
    echo [OK] Logs cleaned
)
if exist "%NIFI_HOME%\flowfile_repository" (
    rd /s /q "%NIFI_HOME%\flowfile_repository" 2>nul
    echo [OK] FlowFile repository cleaned
)
if exist "%NIFI_HOME%\content_repository" (
    rd /s /q "%NIFI_HOME%\content_repository" 2>nul
    echo [OK] Content repository cleaned
)
if exist "%NIFI_HOME%\provenance_repository" (
    rd /s /q "%NIFI_HOME%\provenance_repository" 2>nul
    echo [OK] Provenance repository cleaned
)
if exist "%NIFI_HOME%\work" (
    rd /s /q "%NIFI_HOME%\work" 2>nul
    echo [OK] Work directory cleaned
)
goto :done

:clean_all
echo.
echo ================================================================================
echo   WARNING: DESTRUCTIVE OPERATION
echo ================================================================================
echo.
echo This will DELETE:
echo   - All logs
echo   - All temporary data (flowfile, content, provenance repos)
echo   - Flow definitions (conf/flow.xml.gz)
echo   - User credentials
echo   - ALL NiFi data
echo.
echo This CANNOT be undone!
echo.
choice /C YN /M "Are you ABSOLUTELY SURE you want to continue"
if errorlevel 2 (
    echo [INFO] Operation cancelled
    exit /b 0
)

echo.
echo [INFO] Cleaning everything...

if exist "%NIFI_HOME%\logs" (
    rd /s /q "%NIFI_HOME%\logs"
    mkdir "%NIFI_HOME%\logs"
    echo [OK] Logs cleaned
)
if exist "%NIFI_HOME%\flowfile_repository" (
    rd /s /q "%NIFI_HOME%\flowfile_repository"
    echo [OK] FlowFile repository cleaned
)
if exist "%NIFI_HOME%\content_repository" (
    rd /s /q "%NIFI_HOME%\content_repository"
    echo [OK] Content repository cleaned
)
if exist "%NIFI_HOME%\provenance_repository" (
    rd /s /q "%NIFI_HOME%\provenance_repository"
    echo [OK] Provenance repository cleaned
)
if exist "%NIFI_HOME%\database_repository" (
    rd /s /q "%NIFI_HOME%\database_repository"
    echo [OK] Database repository cleaned
)
if exist "%NIFI_HOME%\state" (
    rd /s /q "%NIFI_HOME%\state"
    echo [OK] State directory cleaned
)
if exist "%NIFI_HOME%\work" (
    rd /s /q "%NIFI_HOME%\work"
    echo [OK] Work directory cleaned
)
if exist "%NIFI_HOME%\conf\flow.xml.gz" (
    del /q "%NIFI_HOME%\conf\flow.xml.gz"
    echo [OK] Flow definition deleted
)
if exist "%NIFI_HOME%\conf\authorizations.xml" (
    del /q "%NIFI_HOME%\conf\authorizations.xml"
    echo [OK] Authorizations deleted
)
if exist "%NIFI_HOME%\conf\users.xml" (
    del /q "%NIFI_HOME%\conf\users.xml"
    echo [OK] Users deleted
)

echo.
echo [SUCCESS] NiFi completely cleaned
echo [INFO] Next startup will be like first-time installation
goto :done

:clean_build
:full_rebuild
echo.
echo ================================================================================
echo   Full Rebuild
echo ================================================================================
echo.
echo This will:
echo   1. Clean all NiFi data
echo   2. Delete the current build
echo   3. Rebuild NiFi from source (~10 minutes)
echo.
choice /C YN /M "Continue with full rebuild"
if errorlevel 2 (
    echo [INFO] Operation cancelled
    exit /b 0
)

echo.
echo [INFO] Cleaning existing build...
if exist "%NIFI_ASSEMBLY_DIR%" (
    rd /s /q "%NIFI_ASSEMBLY_DIR%"
    echo [OK] Build directory cleaned
)

echo.
echo [INFO] Starting rebuild...
cd "%PROJECT_ROOT%\nifi-build"
call build.bat --clean --skip-tests

if %ERRORLEVEL% equ 0 (
    echo.
    echo ================================================================================
    echo [SUCCESS] Rebuild completed!
    echo ================================================================================
    echo.
    echo You can now start NiFi with: start-nifi.bat
) else (
    echo.
    echo ================================================================================
    echo [ERROR] Rebuild failed!
    echo ================================================================================
    echo.
    echo Check the logs at: %PROJECT_ROOT%\nifi-build\logs\
)
goto :end

:done
echo.
echo ================================================================================
echo [SUCCESS] Clean operation completed
echo ================================================================================
echo.
echo You can now start NiFi with: start-nifi.bat
echo.

:end
echo ================================================================================

endlocal
exit /b 0
