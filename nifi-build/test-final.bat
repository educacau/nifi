@echo off
setlocal enabledelayedexpansion

echo ================================================================================
echo Final Validation Tests for build.bat v1.1.0
echo ================================================================================
echo.

set PASS_COUNT=0
set FAIL_COUNT=0
set TOTAL_TESTS=0

REM Test 1: Help Command
echo [TEST 1] Testing --help flag...
set /a TOTAL_TESTS+=1
.\build.bat --help >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [PASS] Help command works
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Help command failed
    set /a FAIL_COUNT+=1
)
echo.

REM Test 2: Maven Wrapper Detection
echo [TEST 2] Testing Maven Wrapper detection...
set /a TOTAL_TESTS+=1
if exist "..\mvnw.cmd" (
    echo [PASS] Maven Wrapper found at ..\mvnw.cmd
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Maven Wrapper not found
    set /a FAIL_COUNT+=1
)
echo.

REM Test 3: Log Directory
echo [TEST 3] Testing log directory...
set /a TOTAL_TESTS+=1
if exist "logs\" (
    echo [PASS] Log directory exists
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Log directory not found
    set /a FAIL_COUNT+=1
)
echo.

REM Test 4: Configuration File
echo [TEST 4] Testing configuration file...
set /a TOTAL_TESTS+=1
if exist "config\build.env" (
    echo [PASS] Configuration file exists
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Configuration file not found
    set /a FAIL_COUNT+=1
)
echo.

REM Test 5: Dry-run Script
echo [TEST 5] Testing dry-run utility...
set /a TOTAL_TESTS+=1
if exist "build-dry-run.bat" (
    echo [PASS] Dry-run script exists
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Dry-run script not found
    set /a FAIL_COUNT+=1
)
echo.

REM Test 6: README Documentation
echo [TEST 6] Testing documentation...
set /a TOTAL_TESTS+=1
if exist "README.md" (
    echo [PASS] README.md exists
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] README.md not found
    set /a FAIL_COUNT+=1
)
echo.

REM Test 7: Log Timestamp Format
echo [TEST 7] Testing log timestamp format...
set /a TOTAL_TESTS+=1
powershell.exe -Command ".\build.bat --help 2>&1 | Out-Null"
for /f "tokens=*" %%a in ('dir /b /o-d logs\build_*.log 2^>nul ^| findstr /r "build_20.*\.log"') do (
    echo [PASS] New log format detected: %%a
    set /a PASS_COUNT+=1
    goto :test8
)
echo [FAIL] New timestamp format not found
set /a FAIL_COUNT+=1
:test8
echo.

REM Test 8: Dry-run Command Generation
echo [TEST 8] Testing Maven command generation...
set /a TOTAL_TESTS+=1
.\build-dry-run.bat --skip-tests 2>&1 | findstr /C:"mvn install" >nul
if %ERRORLEVEL% equ 0 (
    echo [PASS] Maven command generation works
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Maven command generation failed
    set /a FAIL_COUNT+=1
)
echo.

REM Test 9: All Flags Work
echo [TEST 9] Testing all flags with dry-run...
set /a TOTAL_TESTS+=1
.\build-dry-run.bat --clean --skip-tests --no-parallel 2>&1 | findstr /C:"mvn clean install" >nul
if %ERRORLEVEL% equ 0 (
    echo [PASS] Multiple flags work together
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] Multiple flags failed
    set /a FAIL_COUNT+=1
)
echo.

REM Test 10: JAVA_HOME Detection
echo [TEST 10] Testing JAVA_HOME detection...
set /a TOTAL_TESTS+=1
if defined JAVA_HOME (
    echo [PASS] JAVA_HOME is set: %JAVA_HOME%
    set /a PASS_COUNT+=1
) else (
    echo [FAIL] JAVA_HOME is not set
    set /a FAIL_COUNT+=1
)
echo.

REM Summary
echo ================================================================================
echo Test Summary
echo ================================================================================
echo Total Tests:  %TOTAL_TESTS%
echo Passed:       %PASS_COUNT%
echo Failed:       %FAIL_COUNT%

set /a PASS_PERCENT=(%PASS_COUNT%*100)/%TOTAL_TESTS%
echo Success Rate: %PASS_PERCENT%%%
echo ================================================================================
echo.

if %FAIL_COUNT% equ 0 (
    echo [SUCCESS] All tests passed! Build automation is ready for use.
    exit /b 0
) else (
    echo [WARNING] Some tests failed. Please review the results above.
    exit /b 1
)

endlocal
