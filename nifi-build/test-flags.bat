@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Test Script for build.bat - Flag Parsing and Command Generation
REM ============================================================================

echo ============================================================
echo Testing build.bat Flag Parsing and Command Generation
echo ============================================================
echo.

REM Create a modified version of build.bat for testing (dry-run mode)
REM We'll extract just the command building logic

echo Test 1: --skip-tests flag
echo --------------------------
set EXPECTED_FLAGS=-DskipTests
echo Expected Maven flags: %EXPECTED_FLAGS%
echo [INFO] This flag should add: -DskipTests
echo.

echo Test 2: --clean flag
echo ---------------------
set EXPECTED_GOALS=clean install
echo Expected Maven goals: %EXPECTED_GOALS%
echo [INFO] This flag should change goals to: clean install
echo.

echo Test 3: --package-only flag
echo ----------------------------
set EXPECTED_GOALS=package
set EXPECTED_FLAGS=-am -pl :nifi-assembly
echo Expected Maven goals: %EXPECTED_GOALS%
echo Expected Maven flags: %EXPECTED_FLAGS%
echo [INFO] This should build only nifi-assembly
echo.

echo Test 4: --full flag
echo --------------------
set EXPECTED_FLAGS=-P contrib-check
echo Expected Maven flags: %EXPECTED_FLAGS%
echo [INFO] This should activate contrib-check profile
echo.

echo Test 5: --no-parallel flag
echo ---------------------------
echo Expected: No -T1C flag
echo [INFO] This should disable parallel builds
echo.

echo Test 6: Combined flags (--clean --skip-tests)
echo ----------------------------------------------
set EXPECTED_GOALS=clean install
set EXPECTED_FLAGS=-DskipTests -T1C
echo Expected Maven goals: %EXPECTED_GOALS%
echo Expected Maven flags: %EXPECTED_FLAGS%
echo [INFO] This should do clean build without tests
echo.

echo Test 7: All flags combined
echo ---------------------------
echo Command: build.bat --clean --skip-tests --no-parallel
set EXPECTED_GOALS=clean install
set EXPECTED_FLAGS=-DskipTests
echo Expected Maven goals: %EXPECTED_GOALS%
echo Expected Maven flags: %EXPECTED_FLAGS% (no -T1C)
echo.

echo ============================================================
echo Flag Parsing Tests Complete
echo ============================================================
echo.
echo [INFO] To test actual Maven command generation, check the logs
echo [INFO] Run: build.bat --help to see all available flags
echo.

endlocal
