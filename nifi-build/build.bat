@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Apache NiFi Build Automation Script
REM Version: 1.1.0
REM Description: Automated build script for Apache NiFi with logging and
REM              error handling
REM Changelog:
REM   1.1.0 - Added Maven Wrapper support, fixed tee command, improved timestamps
REM   1.0.0 - Initial release
REM ============================================================================

REM Define color codes for Windows (using PowerShell)
set "ESC="
set "COLOR_RESET=[0m"
set "COLOR_GREEN=[32m"
set "COLOR_YELLOW=[33m"
set "COLOR_RED=[31m"
set "COLOR_BLUE=[34m"
set "COLOR_CYAN=[36m"

REM Get current timestamp for log file (using PowerShell for consistency)
for /f "tokens=*" %%a in ('powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'"') do set TIMESTAMP=%%a

REM Configuration
set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "LOG_DIR=%SCRIPT_DIR%logs"
set "CONFIG_FILE=%SCRIPT_DIR%config\build.env"
set "LOGFILE=%LOG_DIR%\build_%TIMESTAMP%.log"

REM Create logs directory if it doesn't exist
if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"

REM Start timing
set START_TIME=%TIME%

REM ============================================================================
REM Display Banner
REM ============================================================================
echo.
echo ================================================================================
echo   Apache NiFi Build Automation
echo   Date: %DATE% %TIME%
echo   Log: %LOGFILE%
echo ================================================================================
echo.

REM Log header
echo ================================================================================ >> "%LOGFILE%"
echo Apache NiFi Build Automation - %DATE% %TIME% >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo. >> "%LOGFILE%"

REM ============================================================================
REM Load Configuration (if exists)
REM ============================================================================
if exist "%CONFIG_FILE%" (
    echo [INFO] Loading configuration from build.env...
    echo [INFO] Loading configuration from build.env... >> "%LOGFILE%"
    call "%CONFIG_FILE%"
) else (
    echo [WARN] Configuration file not found: %CONFIG_FILE%
    echo [WARN] Configuration file not found: %CONFIG_FILE% >> "%LOGFILE%"
)

REM ============================================================================
REM Parse Command Line Arguments
REM ============================================================================
set SKIP_TESTS=false
set CLEAN_BUILD=false
set PACKAGE_ONLY=false
set FULL_BUILD=false
set PARALLEL_BUILD=true
set GIT_PULL=false
set MAVEN_OPTS_CUSTOM=
set MAVEN_PROFILES=

:parse_args
if "%~1"=="" goto :args_done
if /i "%~1"=="--skip-tests" set SKIP_TESTS=true
if /i "%~1"=="--clean" set CLEAN_BUILD=true
if /i "%~1"=="--package-only" set PACKAGE_ONLY=true
if /i "%~1"=="--full" set FULL_BUILD=true
if /i "%~1"=="--no-parallel" set PARALLEL_BUILD=false
if /i "%~1"=="--git-pull" set GIT_PULL=true
if /i "%~1"=="--help" goto :show_help
if /i "%~1"=="-h" goto :show_help
shift
goto :parse_args
:args_done

REM ============================================================================
REM Validate Environment
REM ============================================================================
echo [INFO] Validating environment...
echo [INFO] Validating environment... >> "%LOGFILE%"

REM Check JAVA_HOME
if "%JAVA_HOME%"=="" (
    echo [ERROR] JAVA_HOME is not set!
    echo [ERROR] Please set JAVA_HOME to your JDK installation directory.
    echo [ERROR] JAVA_HOME is not set! >> "%LOGFILE%"
    goto :error_exit
)

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo [ERROR] Java executable not found at: %JAVA_HOME%\bin\java.exe
    echo [ERROR] Java executable not found at: %JAVA_HOME%\bin\java.exe >> "%LOGFILE%"
    goto :error_exit
)

echo [OK] JAVA_HOME: %JAVA_HOME%
echo [OK] JAVA_HOME: %JAVA_HOME% >> "%LOGFILE%"

REM Check Java version
"%JAVA_HOME%\bin\java.exe" -version 2>&1 | findstr /i "version" >> "%LOGFILE%"
"%JAVA_HOME%\bin\java.exe" -version 2>&1 | findstr /i "version"

REM Check Maven (with Maven Wrapper fallback)
set MAVEN_CMD=mvn
set MAVEN_SOURCE=PATH

if defined MAVEN_HOME (
    set "MAVEN_CMD=%MAVEN_HOME%\bin\mvn.cmd"
    set MAVEN_SOURCE=MAVEN_HOME
    echo [OK] MAVEN_HOME: %MAVEN_HOME%
    echo [OK] MAVEN_HOME: %MAVEN_HOME% >> "%LOGFILE%"
    goto :maven_found
)

where mvn >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set MAVEN_SOURCE=PATH
    echo [OK] Maven found in PATH
    echo [OK] Maven found in PATH >> "%LOGFILE%"
    goto :maven_found
)

REM Try Maven Wrapper as fallback
if exist "%PROJECT_ROOT%\mvnw.cmd" (
    set "MAVEN_CMD=%PROJECT_ROOT%\mvnw.cmd"
    set MAVEN_SOURCE=Maven Wrapper
    echo [OK] Using Maven Wrapper (mvnw.cmd)
    echo [OK] Using Maven Wrapper (mvnw.cmd) >> "%LOGFILE%"
    goto :maven_found
)

REM No Maven found
echo [ERROR] Maven not found!
echo [ERROR] Please install Maven 3.8+ or ensure mvnw.cmd exists in project root.
echo [ERROR] Maven not found in PATH, MAVEN_HOME, or as Maven Wrapper >> "%LOGFILE%"
goto :error_exit

:maven_found
echo [OK] Maven detected from: %MAVEN_SOURCE%
echo [OK] Maven detected from: %MAVEN_SOURCE% >> "%LOGFILE%"

REM Check Maven version
call "%MAVEN_CMD%" -version >> "%LOGFILE%" 2>&1
call "%MAVEN_CMD%" -version 2>&1 | findstr /i "Apache Maven"

REM Check Git (optional)
where git >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo [OK] Git found
    echo [OK] Git found >> "%LOGFILE%"
) else (
    echo [WARN] Git not found - git pull will be skipped
    echo [WARN] Git not found >> "%LOGFILE%"
    set GIT_PULL=false
)

echo.
echo [INFO] Environment validation completed successfully!
echo. >> "%LOGFILE%"

REM ============================================================================
REM Git Pull (if requested)
REM ============================================================================
if "%GIT_PULL%"=="true" (
    echo [INFO] Pulling latest changes from git...
    echo [INFO] Pulling latest changes from git... >> "%LOGFILE%"
    cd "%PROJECT_ROOT%"
    git pull >> "%LOGFILE%" 2>&1
    if %ERRORLEVEL% neq 0 (
        echo [WARN] Git pull failed or not in a git repository
        echo [WARN] Git pull failed >> "%LOGFILE%"
    ) else (
        echo [OK] Git pull completed
    )
    echo.
)

REM ============================================================================
REM Build Configuration Summary
REM ============================================================================
echo ================================================================================
echo Build Configuration Summary
echo ================================================================================
echo Skip Tests:      %SKIP_TESTS%
echo Clean Build:     %CLEAN_BUILD%
echo Package Only:    %PACKAGE_ONLY%
echo Full Build:      %FULL_BUILD%
echo Parallel Build:  %PARALLEL_BUILD%
echo Git Pull:        %GIT_PULL%
echo ================================================================================
echo.

echo ================================================================================ >> "%LOGFILE%"
echo Build Configuration Summary >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo Skip Tests:      %SKIP_TESTS% >> "%LOGFILE%"
echo Clean Build:     %CLEAN_BUILD% >> "%LOGFILE%"
echo Package Only:    %PACKAGE_ONLY% >> "%LOGFILE%"
echo Full Build:      %FULL_BUILD% >> "%LOGFILE%"
echo Parallel Build:  %PARALLEL_BUILD% >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo. >> "%LOGFILE%"

REM ============================================================================
REM Build Maven Command
REM ============================================================================
cd "%PROJECT_ROOT%"

set "MVN_GOALS=install"
set "MVN_FLAGS="

REM Clean build
if "%CLEAN_BUILD%"=="true" (
    set "MVN_GOALS=clean install"
)

REM Skip tests
if "%SKIP_TESTS%"=="true" (
    set "MVN_FLAGS=%MVN_FLAGS% -DskipTests"
)

REM Parallel build
if "%PARALLEL_BUILD%"=="true" (
    set "MVN_FLAGS=%MVN_FLAGS% -T1C"
)

REM Package only
if "%PACKAGE_ONLY%"=="true" (
    set "MVN_GOALS=package"
    set "MVN_FLAGS=%MVN_FLAGS% -am -pl :nifi-assembly"
)

REM Full build with checks
if "%FULL_BUILD%"=="true" (
    set "MVN_FLAGS=%MVN_FLAGS% -P contrib-check"
)

set "MVN_COMMAND=%MAVEN_CMD% %MVN_GOALS% %MVN_FLAGS%"

REM ============================================================================
REM Execute Maven Build
REM ============================================================================
echo [INFO] Starting Maven build...
echo [INFO] Command: %MVN_COMMAND%
echo [INFO] Working directory: %PROJECT_ROOT%
echo.
echo [INFO] Starting Maven build... >> "%LOGFILE%"
echo [INFO] Command: %MVN_COMMAND% >> "%LOGFILE%"
echo [INFO] Working directory: %PROJECT_ROOT% >> "%LOGFILE%"
echo. >> "%LOGFILE%"

REM Execute Maven with output to both console and log
echo ================================================================================ >> "%LOGFILE%"
echo Maven Build Output >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo. >> "%LOGFILE%"

REM Use PowerShell Tee-Object for cross-platform compatibility
powershell -NoProfile -Command "& {%MVN_COMMAND% 2>&1 | Tee-Object -FilePath '%LOGFILE%' -Append}"
set BUILD_RESULT=%ERRORLEVEL%

echo. >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo Build completed with exit code: %BUILD_RESULT% >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"

REM ============================================================================
REM Check Build Result
REM ============================================================================
if %BUILD_RESULT% neq 0 (
    echo.
    echo ================================================================================
    echo [ERROR] BUILD FAILED!
    echo ================================================================================
    echo Exit Code: %BUILD_RESULT%
    echo Log File:  %LOGFILE%
    echo.
    echo Please check the log file for detailed error messages.
    echo ================================================================================

    echo. >> "%LOGFILE%"
    echo [ERROR] BUILD FAILED with exit code %BUILD_RESULT% >> "%LOGFILE%"

    goto :error_exit
)

REM ============================================================================
REM Build Successful
REM ============================================================================
echo.
echo ================================================================================
echo [SUCCESS] BUILD COMPLETED SUCCESSFULLY!
echo ================================================================================

echo. >> "%LOGFILE%"
echo [SUCCESS] BUILD COMPLETED SUCCESSFULLY! >> "%LOGFILE%"

REM Find and display the built artifacts
echo.
echo [INFO] Build artifacts:
echo [INFO] Build artifacts: >> "%LOGFILE%"

if exist "%PROJECT_ROOT%\nifi-assembly\target" (
    dir /b "%PROJECT_ROOT%\nifi-assembly\target\nifi-*-bin.zip" 2>nul
    if %ERRORLEVEL% equ 0 (
        for %%f in ("%PROJECT_ROOT%\nifi-assembly\target\nifi-*-bin.zip") do (
            echo   - %%~nxf (%%~zf bytes)
            echo   - %%~nxf (%%~zf bytes) >> "%LOGFILE%"
        )
    )

    dir /b "%PROJECT_ROOT%\nifi-assembly\target\nifi-*-bin" 2>nul
    if %ERRORLEVEL% equ 0 (
        for /d %%d in ("%PROJECT_ROOT%\nifi-assembly\target\nifi-*-bin") do (
            echo   - %%~nxd\ (directory)
            echo   - %%~nxd\ (directory) >> "%LOGFILE%"
        )
    )
)

REM ============================================================================
REM Calculate Build Time
REM ============================================================================
set END_TIME=%TIME%

echo.
echo ================================================================================
echo Build Summary
echo ================================================================================
echo Start Time:  %START_TIME%
echo End Time:    %END_TIME%
echo Log File:    %LOGFILE%
echo ================================================================================
echo.

echo. >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo Build Summary >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"
echo Start Time:  %START_TIME% >> "%LOGFILE%"
echo End Time:    %END_TIME% >> "%LOGFILE%"
echo ================================================================================ >> "%LOGFILE%"

endlocal
exit /b 0

REM ============================================================================
REM Error Exit Handler
REM ============================================================================
:error_exit
echo.
echo [ERROR] Build process terminated with errors!
echo [ERROR] Check log file: %LOGFILE%
echo.
echo [ERROR] Build process terminated with errors! >> "%LOGFILE%"
endlocal
exit /b 1

REM ============================================================================
REM Help Display
REM ============================================================================
:show_help
echo.
echo Apache NiFi Build Automation Script
echo.
echo Usage: build.bat [OPTIONS]
echo.
echo Options:
echo   --skip-tests      Skip unit tests during build
echo   --clean           Perform a clean build (mvn clean install)
echo   --package-only    Build only the nifi-assembly package
echo   --full            Full build with contrib-check profile (includes checkstyle, PMD)
echo   --no-parallel     Disable parallel build (slower but uses less memory)
echo   --git-pull        Pull latest changes from git before building
echo   -h, --help        Display this help message
echo.
echo Examples:
echo   build.bat --skip-tests --clean
echo   build.bat --full
echo   build.bat --package-only
echo   build.bat --git-pull --skip-tests
echo.
echo Environment Variables:
echo   JAVA_HOME         Path to JDK installation (required)
echo   MAVEN_HOME        Path to Maven installation (optional if mvn is in PATH)
echo.
echo Log files are saved to: %SCRIPT_DIR%logs\
echo.
endlocal
exit /b 0
