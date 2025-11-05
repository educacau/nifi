# Quick Start Guide - Apache NiFi Build Automation

## 5-Minute Setup

### Prerequisites Check

1. **Java 17+** is installed and `JAVA_HOME` is set
2. **Maven 3.8+** is installed (or Maven Wrapper is available)

### Quick Build

```cmd
# Navigate to build directory
cd nifi-build

# Run your first build (without tests for speed)
build.bat --skip-tests
```

That's it! Your build will:
- ✅ Validate your environment
- ✅ Build all NiFi modules
- ✅ Create logs in `logs/`
- ✅ Generate package in `nifi-assembly/target/`

## Common Commands

```cmd
# Fast development build
build.bat --skip-tests

# Clean build (start fresh)
build.bat --clean --skip-tests

# Build with all quality checks (for PR/release)
build.bat --full

# Just rebuild the final package
build.bat --package-only

# Update code and build
build.bat --git-pull --skip-tests
```

## What to Expect

### Successful Build
```
================================================================================
[SUCCESS] BUILD COMPLETED SUCCESSFULLY!
================================================================================

[INFO] Build artifacts:
  - nifi-2.6.0-bin.zip (450123456 bytes)
  - nifi-2.6.0-bin\ (directory)

Start Time:  14:30:00
End Time:    14:45:23
Log File:    logs\build_2025-11-03_14-30.log
```

### Build Time Estimates

- **First build**: ~15-20 minutes (downloading dependencies)
- **Subsequent builds**: ~10 minutes (--skip-tests)
- **Package only**: ~5 minutes (--package-only)

## Troubleshooting

### "JAVA_HOME is not set"

**Fix:** Set JAVA_HOME environment variable:
```cmd
setx JAVA_HOME "C:\Program Files\Java\jdk-21"
```
Then restart your terminal.

### "Maven not found"

**Fix:** Install Maven or ensure it's in your PATH:
```cmd
# Check if Maven is installed
mvn -version

# Or use Maven Wrapper (already in project)
..\mvnw.cmd -version
```

### Build Failed

**Fix:** Check the log file (path shown in error message):
```cmd
# View the most recent log
dir /o-d logs\*.log | findstr /n "^" | findstr "^1:"
```

## Next Steps

1. **Read Full Documentation**: See `README.md` for all features
2. **Customize Build**: Edit `config/build.env` for your environment
3. **Run NiFi**: Navigate to `nifi-assembly/target/nifi-*/` and run `bin/nifi.cmd start`
4. **CI/CD Integration**: Use `.github-workflows-example.yml` as template

## Need Help?

- Full documentation: `README.md`
- Configuration options: `config/build.env`
- Build logs: `logs/build_*.log`
- NiFi documentation: https://nifi.apache.org/docs/

## Pro Tips

1. **Save time**: Always use `--skip-tests` for development builds
2. **Save disk**: Use `--package-only` if you only need the final artifact
3. **Clean slate**: Use `--clean` if builds behave strangely
4. **Quality checks**: Use `--full` before submitting PRs

Enjoy your automated builds! 🚀
