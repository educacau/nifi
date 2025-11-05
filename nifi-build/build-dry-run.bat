@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Dry-Run Version of build.bat - Shows Maven command without executing
REM ============================================================================

set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "CONFIG_FILE=%SCRIPT_DIR%config\build.env"

echo.
echo ================================================================================
echo   Apache NiFi Build Automation - DRY RUN MODE
echo   (Shows Maven command without executing)
echo ================================================================================
echo.

REM Load Configuration (if exists)
if exist "%CONFIG_FILE%" (
    echo [INFO] Loading configuration from build.env...
    call "%CONFIG_FILE%"
)

REM Parse Command Line Arguments
set SKIP_TESTS=false
set CLEAN_BUILD=false
set PACKAGE_ONLY=false
set FULL_BUILD=false
set PARALLEL_BUILD=true
set GIT_PULL=false

:parse_args
if "%~1"=="" goto :args_done
if /i "%~1"=="--skip-tests" set SKIP_TESTS=true
if /i "%~1"=="--clean" set CLEAN_BUILD=true
if /i "%~1"=="--package-only" set PACKAGE_ONLY=true
if /i "%~1"=="--full" set FULL_BUILD=true
if /i "%~1"=="--no-parallel" set PARALLEL_BUILD=false
if /i "%~1"=="--git-pull" set GIT_PULL=true
shift
goto :parse_args
:args_done

REM Display Configuration
echo Build Configuration:
echo --------------------
echo Skip Tests:      %SKIP_TESTS%
echo Clean Build:     %CLEAN_BUILD%
echo Package Only:    %PACKAGE_ONLY%
echo Full Build:      %FULL_BUILD%
echo Parallel Build:  %PARALLEL_BUILD%
echo Git Pull:        %GIT_PULL%
echo.

REM Build Maven Command
set "MVN_GOALS=install"
set "MVN_FLAGS="

REM Clean build
if "%CLEAN_BUILD%"=="true" (
    set "MVN_GOALS=clean install"
    echo [COMMAND] Adding 'clean' goal
)

REM Skip tests
if "%SKIP_TESTS%"=="true" (
    set "MVN_FLAGS=!MVN_FLAGS! -DskipTests"
    echo [COMMAND] Adding '-DskipTests' flag
)

REM Parallel build
if "%PARALLEL_BUILD%"=="true" (
    set "MVN_FLAGS=!MVN_FLAGS! -T1C"
    echo [COMMAND] Adding '-T1C' flag (parallel build)
)

REM Package only
if "%PACKAGE_ONLY%"=="true" (
    set "MVN_GOALS=package"
    set "MVN_FLAGS=!MVN_FLAGS! -am -pl :nifi-assembly"
    echo [COMMAND] Changing to 'package' goal with '-am -pl :nifi-assembly'
)

REM Full build with checks
if "%FULL_BUILD%"=="true" (
    set "MVN_FLAGS=!MVN_FLAGS! -P contrib-check"
    echo [COMMAND] Adding '-P contrib-check' profile
)

REM Display final Maven command
echo.
echo ================================================================================
echo Generated Maven Command:
echo ================================================================================
echo.
echo Working Directory: %PROJECT_ROOT%
echo.
echo Command:
echo mvn %MVN_GOALS% %MVN_FLAGS%
echo.
echo ================================================================================
echo.

if "%GIT_PULL%"=="true" (
    echo [INFO] Git pull would be executed before build
    echo.
)

echo [DRY-RUN] This is a dry-run. No actual build will be executed.
echo [DRY-RUN] To execute the build, use: build.bat with the same flags
echo.

endlocal
exit /b 0
