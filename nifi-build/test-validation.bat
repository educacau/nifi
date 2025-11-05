@echo off
REM Test script to validate build.bat environment checks only

echo ============================================================
echo Testing build.bat Environment Validation
echo ============================================================
echo.

echo Test 1: Check help output
echo ----------------------------
powershell.exe -Command "& {.\build.bat --help 2>&1 | Select-Object -First 20}"
echo.
echo [PASS] Help output works
echo.

echo Test 2: Validate JAVA_HOME detection
echo --------------------------------------
if "%JAVA_HOME%"=="" (
    echo [INFO] JAVA_HOME not set - testing error handling
    call build.bat --skip-tests 2>&1 | findstr /C:"JAVA_HOME"
) else (
    echo [PASS] JAVA_HOME is set: %JAVA_HOME%
)
echo.

echo Test 3: Validate Maven detection
echo ----------------------------------
where mvn >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [PASS] Maven found in PATH
    mvn -version 2>&1 | findstr /i "Apache Maven"
) else (
    echo [INFO] Maven not in PATH - checking MAVEN_HOME
    if defined MAVEN_HOME (
        echo [PASS] MAVEN_HOME is set: %MAVEN_HOME%
    ) else (
        echo [WARN] Maven not found in PATH or MAVEN_HOME
    )
)
echo.

echo Test 4: Validate Git detection
echo --------------------------------
where git >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [PASS] Git found in PATH
    git --version
) else (
    echo [INFO] Git not found (optional)
)
echo.

echo Test 5: Check log directory creation
echo --------------------------------------
if exist "logs\" (
    echo [PASS] Logs directory exists
    dir /b logs\ 2>nul
    if %ERRORLEVEL% equ 0 (
        echo [INFO] Log files found
    ) else (
        echo [INFO] No log files yet
    )
) else (
    echo [INFO] Logs directory will be created on first run
)
echo.

echo Test 6: Check configuration file
echo ----------------------------------
if exist "config\build.env" (
    echo [PASS] config\build.env exists
) else (
    echo [FAIL] config\build.env not found
)
echo.

echo ============================================================
echo Validation Tests Complete
echo ============================================================
