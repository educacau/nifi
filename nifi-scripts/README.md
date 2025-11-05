# Apache NiFi - Management Scripts

Automated scripts to simplify Apache NiFi local development and testing.

## 📋 Scripts Available

| Script | Description | Usage |
|--------|-------------|-------|
| **start-nifi.bat** | Build (if needed) and start NiFi | Primary script |
| **stop-nifi.bat** | Stop NiFi gracefully | When done testing |
| **status-nifi.bat** | Check if NiFi is running | Quick status check |
| **logs-nifi.bat** | View NiFi logs (multiple modes) | Debugging |
| **credentials-nifi.bat** | View or set credentials | Access management |
| **clean-nifi.bat** | Clean data/logs or rebuild | Fresh start |

---

## 🚀 Quick Start

### First Time Setup

```cmd
cd C:\Projetos\nifi-2.6.0\nifi-scripts
start-nifi.bat
```

**What happens:**
1. ✅ Checks if NiFi is built
2. ✅ If not, runs `nifi-build/build.bat --skip-tests` (~10 minutes)
3. ✅ Starts NiFi server
4. ✅ Waits for initialization (1-2 minutes)
5. ✅ Displays auto-generated credentials
6. ✅ Opens browser to `https://localhost:8443/nifi`

### Subsequent Runs

```cmd
start-nifi.bat
```
Skips build and just starts NiFi (~30 seconds).

---

## 📖 Detailed Usage

### 1. start-nifi.bat

**Automatically builds and starts NiFi**

```cmd
start-nifi.bat
```

**Features:**
- Auto-detects if build exists
- Builds NiFi if needed (first run)
- Starts the server
- Monitors logs for successful startup
- Extracts and displays credentials
- Offers to open browser

**Output Example:**
```
================================================================================
  Apache NiFi - Start Script
================================================================================

[1/6] Checking if NiFi is built...
[OK] NiFi build found

[2/6] Locating NiFi installation...
[OK] NiFi found at: C:\...\nifi-2.6.0

[3/6] Checking if NiFi is already running...
[OK] NiFi is not running

[4/6] Starting NiFi...
[OK] NiFi start command issued

[5/6] Waiting for NiFi to start...
[OK] NiFi has started successfully!

[6/6] Retrieving credentials...
================================================================================
  NiFi Credentials
================================================================================
Generated Username [abc123...]
Generated Password [xyz789...]
================================================================================

[INFO] NiFi URL: https://localhost:8443/nifi
Open browser now? (Y/N)
```

---

### 2. stop-nifi.bat

**Stops NiFi gracefully**

```cmd
stop-nifi.bat
```

**Output:**
```
================================================================================
  Apache NiFi - Stop Script
================================================================================

[INFO] NiFi location: C:\...\nifi-2.6.0
[INFO] NiFi is running. Stopping...

================================================================================
[SUCCESS] NiFi stopped successfully
================================================================================
```

---

### 3. status-nifi.bat

**Checks NiFi status and displays connection info**

```cmd
status-nifi.bat
```

**Output (Running):**
```
================================================================================
  Apache NiFi - Status Check
================================================================================

Apache NiFi is currently running
Bootstrap Process PID: 12345
Java Process PID: 67890

================================================================================
Status: RUNNING
================================================================================

Connection Information:
  URL:  https://localhost:8443/nifi
  Port: 8443 (default)

Process Information:
  PID:  67890

Logs:
  Location: C:\...\nifi-2.6.0\logs\
  Main log: nifi-app.log

Quick Actions:
  View logs:  logs-nifi.bat
  Stop NiFi:  stop-nifi.bat
  Open browser: start https://localhost:8443/nifi
```

**Output (Not Running):**
```
Apache NiFi is not running

================================================================================
Status: NOT RUNNING
================================================================================

To start NiFi, run: start-nifi.bat
```

---

### 4. logs-nifi.bat

**Interactive log viewer with multiple modes**

```cmd
logs-nifi.bat
```

**Options:**
```
Choose viewing mode:
  [1] Real-time (tail -f style) - Press Ctrl+C to exit
  [2] Last 50 lines
  [3] Last 100 lines
  [4] Full log
  [5] Search for errors
  [6] Search for warnings
  [7] Open in Notepad
```

**Examples:**

**Real-time mode:**
```cmd
logs-nifi.bat
# Select option 1
# See logs as they happen (Ctrl+C to exit)
```

**Search for errors:**
```cmd
logs-nifi.bat
# Select option 5
# Shows all ERROR messages
```

---

### 5. credentials-nifi.bat

**View or set NiFi authentication credentials**

```cmd
credentials-nifi.bat
```

**Menu:**
```
Select an option:
  [1] View current credentials (from logs)
  [2] Set new credentials
  [3] Exit
```

**View Credentials:**
```
[INFO] Current Credentials (from logs):
================================================================================

Generated Username [admin]
Generated Password [Abc123XyzSecure789]
```

**Set New Credentials:**
```
Enter username (default: admin): myuser
Enter password (min 12 chars): MySecurePass123

[SUCCESS] Credentials set successfully!

Username: myuser
Password: MySecurePass123
```

**Note:** NiFi must be stopped to change credentials.

---

### 6. clean-nifi.bat

**Clean NiFi data, logs, or perform full rebuild**

```cmd
clean-nifi.bat
```

**Options:**
```
Select what to clean:
  [1] Clean logs only
  [2] Clean logs and temporary data (flow file repo, content repo)
  [3] Clean everything including flow definitions (DESTRUCTIVE!)
  [4] Full rebuild (clean + rebuild NiFi from source)
  [5] Cancel
```

**Option Details:**

**1. Clean logs only:**
- Deletes all log files
- Safe operation
- Useful for reducing disk space

**2. Clean logs and temporary data:**
- Deletes logs
- Deletes flowfile repository
- Deletes content repository
- Deletes provenance repository
- **Preserves:** Flow definitions, credentials

**3. Clean everything (DESTRUCTIVE):**
- ⚠️ **WARNING:** Cannot be undone!
- Deletes ALL data
- Deletes flow definitions
- Deletes credentials
- Like fresh installation

**4. Full rebuild:**
- Cleans everything
- Deletes build artifacts
- Rebuilds NiFi from source
- Takes ~10 minutes

---

## 🔧 Common Workflows

### Daily Development

```cmd
# Morning - Start NiFi
start-nifi.bat

# During day - Check status
status-nifi.bat

# Debug issues - View logs
logs-nifi.bat

# Evening - Stop NiFi
stop-nifi.bat
```

### Fresh Start

```cmd
# Clean all data and rebuild
clean-nifi.bat
# Select option 4 (Full rebuild)

# Start with fresh installation
start-nifi.bat
```

### Debugging

```cmd
# Check if running
status-nifi.bat

# View real-time logs
logs-nifi.bat
# Select option 1 (Real-time)

# Search for errors
logs-nifi.bat
# Select option 5 (Search errors)
```

### Credential Management

```cmd
# View current credentials
credentials-nifi.bat
# Select option 1

# Set custom credentials
credentials-nifi.bat
# Select option 2
# Enter username and password
```

---

## 📂 File Locations

After running `start-nifi.bat`, NiFi is located at:

```
nifi-assembly/target/nifi-X.Y.Z-bin/nifi-X.Y.Z/
├── bin/               # Executables (nifi.cmd)
├── conf/              # Configuration files
│   ├── nifi.properties
│   ├── flow.xml.gz    # Your flow definitions
│   └── ...
├── logs/              # Log files
│   ├── nifi-app.log   # Main application log
│   └── ...
├── lib/               # Libraries
├── extensions/        # NiFi extensions (NARs)
├── flowfile_repository/   # Temporary flowfile storage
├── content_repository/    # Content storage
└── provenance_repository/ # Provenance data
```

---

## ⚡ Performance Tips

### First Build
- First build takes ~10-20 minutes
- Downloads Maven dependencies
- Subsequent builds are faster

### Startup Time
- Initial startup: ~1-2 minutes
- Subsequent startups: ~30-60 seconds
- Monitor with `logs-nifi.bat`

### Disk Space
- Full build: ~2GB
- Running NiFi: ~500MB
- Logs can grow large - clean periodically with `clean-nifi.bat`

---

## 🐛 Troubleshooting

### Port 8443 Already in Use

**Problem:**
```
Error: Port 8443 is already in use
```

**Solution 1:** Stop other NiFi instance
```cmd
stop-nifi.bat
```

**Solution 2:** Change port
1. Edit `conf/nifi.properties`
2. Change `nifi.web.https.port=8443` to another port

### Build Failed

**Problem:**
```
[ERROR] Build failed!
```

**Solution:**
```cmd
# Check Java version (must be 17 or 21)
java -version

# Check JAVA_HOME
echo %JAVA_HOME%

# Clean and rebuild
cd nifi-build
build.bat --clean --skip-tests
```

### NiFi Won't Start

**Problem:** NiFi appears to hang during startup

**Solution:**
```cmd
# Check logs for errors
logs-nifi.bat
# Select option 5 (Search for errors)

# Or view real-time
logs-nifi.bat
# Select option 1
```

Common issues:
- Port conflict (8443)
- Insufficient memory
- Corrupted flow.xml.gz

**Recovery:**
```cmd
# Clean everything and start fresh
clean-nifi.bat
# Select option 3 (Clean everything)

start-nifi.bat
```

### Can't Find Credentials

**Problem:** Lost or forgot credentials

**Solution:**
```cmd
# Stop NiFi
stop-nifi.bat

# Set new credentials
credentials-nifi.bat
# Select option 2

# Start NiFi
start-nifi.bat
```

---

## 🔒 Security Notes

1. **HTTPS Only:** NiFi runs on HTTPS (port 8443) by default
2. **Self-Signed Certificate:** Browser will show security warning (expected)
3. **Click "Advanced" → "Proceed" to access
4. **Credentials:** Keep safe, min 12 characters
5. **Production:** Use proper SSL certificates and authentication

---

## 🎯 Tips & Tricks

### Quick Access

Create desktop shortcuts:
```cmd
# Right-click -> New -> Shortcut
Target: C:\Projetos\nifi-2.6.0\nifi-scripts\start-nifi.bat
Name: Start NiFi
```

### Auto-start on Login

Add to Windows Startup folder:
```
Win+R -> shell:startup
Create shortcut to start-nifi.bat
```

### Multiple NiFi Instances

To run multiple instances:
1. Change port in each instance's `nifi.properties`
2. Ensure different data directories
3. Use different credentials

---

## 📚 Additional Resources

- **NiFi Documentation:** https://nifi.apache.org/docs/
- **Build System:** See `nifi-build/README.md`
- **Project Instructions:** See `.claude/instructions.md`

---

## 🆘 Getting Help

1. Check `logs-nifi.bat` for error messages
2. Review `nifi-build/logs/` for build issues
3. Consult Apache NiFi documentation
4. Check `.claude/instructions.md` for project-specific guidance

---

## 📝 Version History

- **v1.0.0** (2025-11-03): Initial release
  - All 6 management scripts
  - Full documentation
  - Auto-build detection
  - Interactive menus

---

**Enjoy using Apache NiFi!** 🚀
