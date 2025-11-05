# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Apache NiFi is a data flow automation platform that processes and distributes data through a browser-based UI. This is a multi-module Maven project with Java 21 backend and Angular 19 frontend, using a specialized NAR (NiFi Archive) packaging system for extensions.

## Build Commands

### Automated Build (Recommended)

**Windows:** Use the automated build script for consistent, reproducible builds:
```cmd
cd nifi-build
build.bat --skip-tests              # Fast build without tests
build.bat --clean --skip-tests      # Clean build without tests
build.bat --full                    # Full build with quality checks
build.bat --package-only            # Build assembly package only
```

See `nifi-build/README.md` for complete documentation and all available options.

### Manual Build

NiFi uses Maven Wrapper (`mvnw` on Unix/Linux, `mvnw.cmd` on Windows).

**Standard Build:**
```shell
./mvnw install -T1C
```
Builds all modules using parallel execution (1 thread per CPU core).

**Build with Code Compliance Checks:**
```shell
./mvnw install -T1C -P contrib-check
```
Runs static analysis including checkstyle, PMD, and licensing checks.

**Build Only Application Binaries:**
```shell
./mvnw install -T1C -am -pl :nifi-assembly
```
Builds just the NiFi application without optional modules. Binary distribution is in `nifi-assembly/target/nifi-*-bin.zip`.

### Frontend Build
Frontend uses Nx workspace with Node.js 22+:
```shell
cd nifi-frontend/src/main/frontend
npm install
npm run build              # Production build
npm run test               # Run tests
npm run test:dev           # Watch mode for tests
npm run prettier           # Check formatting
npm run prettier-format    # Fix formatting
```

### Run Tests
```shell
# Run unit tests for specific module
./mvnw test -pl :module-name

# Run all tests
./mvnw test

# Run system tests
./mvnw verify -pl nifi-system-tests
```

## Running NiFi Locally

### Automated Scripts (Recommended for Windows)

**Quick Start:**
```cmd
cd nifi-scripts
start-nifi.bat
```

This automatically:
- ✅ Builds NiFi if needed (first run)
- ✅ Starts the server
- ✅ Waits for initialization
- ✅ Shows credentials
- ✅ Opens browser

**Available Scripts:**
```cmd
start-nifi.bat        # Build and start NiFi
stop-nifi.bat         # Stop NiFi
status-nifi.bat       # Check if running
logs-nifi.bat         # View logs (multiple modes)
credentials-nifi.bat  # View/set credentials
clean-nifi.bat        # Clean data or rebuild
```

See `nifi-scripts/README.md` for complete documentation.

### Manual Start

After building, the binary distribution is in:
```
nifi-assembly/target/nifi-*-bin/nifi-*/
```

Start NiFi:
```shell
cd nifi-assembly/target/nifi-*-bin/nifi-*/
./bin/nifi.sh start          # Unix/Linux
./bin/nifi.cmd start         # Windows
```

Default URL: `https://localhost:8443/nifi`

Credentials are auto-generated on first startup. Find them with:
```shell
grep Generated logs/nifi-app*log
```

Or set custom credentials:
```shell
./bin/nifi.sh set-single-user-credentials <username> <password>
```

## Architecture

### Module Organization

**Core Framework:**
- `nifi-framework-bundle/` - Core NiFi runtime (flow engine, clustering, web API)
  - `nifi-framework-core/` - Flow controller, processor scheduling, clustering
  - `nifi-framework-nar-utils/` - NAR classloading and extension discovery
  - `nifi-web/` - REST API and UI backend (JAX-RS, Jersey, Jetty)
- `nifi-framework-api/` - Public APIs for framework interaction
- `nifi-server-api/` - Server initialization APIs
- `nifi-bootstrap/` - Application launcher and process management

**Frontend:**
- `nifi-frontend/src/main/frontend/` - Angular 19 + NgRx application
  - Nx monorepo with apps and libs
  - Uses Angular Material for UI components
  - D3.js for flow visualization
  - CodeMirror for expression editing

**Extensions:**
- `nifi-extension-bundles/` - 80+ extension bundles for processors, controllers, and services
  - Each bundle follows pattern: `nifi-{name}-bundle/nifi-{name}-processors/` and `nifi-{name}-nar/`
  - Standard bundles: kafka, aws, azure, elasticsearch, http, scripting, etc.
- `nifi-extension-utils/` - Shared utilities for building extensions
- `nifi-standard-services/` - Common controller services (DBCPConnectionPool, SSLContextService, etc.)

**Testing:**
- `nifi-mock/` - Mock framework for unit testing processors
- `nifi-system-tests/` - Integration tests using Testcontainers

**Other Projects:**
- `nifi-registry/` - Flow versioning and registry
- `minifi/` - Lightweight NiFi agent
- `nifi-stateless/` - Headless NiFi engine for embedded use
- `nifi-toolkit/` - CLI tools and utilities
- `c2/` - Command and Control server

### NAR (NiFi Archive) Packaging System

NiFi uses a custom packaging format called NAR to provide classloader isolation between extensions.

**What is a NAR?**
A NAR is a ZIP file containing an extension and all its dependencies in `META-INF/bundled-dependencies/`. Each NAR gets its own classloader, preventing dependency conflicts between extensions.

**NAR Structure:**
```
nifi-{extension}-bundle/
  ├── nifi-{extension}-processors/      # Implementation code
  │   ├── src/main/java/
  │   └── src/main/resources/
  │       └── META-INF/services/        # Java SPI registration
  └── nifi-{extension}-nar/             # Packaging module
      └── pom.xml                       # <packaging>nar</packaging>
```

**NAR Classloading:**
- Framework creates hierarchical classloader structure
- NARs can depend on parent NARs (e.g., `nifi-standard-shared-nar`)
- Each NAR is unpacked to `work/nar/extensions/` at startup
- Extensions discovered via Java ServiceLoader from SPI files
- See `nifi-framework-bundle/nifi-framework/nifi-nar-utils/` for implementation

**Creating Extensions:**
Use Maven archetypes in `nifi-maven-archetypes/` to scaffold new processors.

### REST API

REST API is in `nifi-framework-bundle/nifi-framework/nifi-web/nifi-web-api/`:
- JAX-RS with Jersey
- DTOs in `nifi-client-dto/`
- Endpoints organized by resource type (processors, connections, flowfile-queues, etc.)
- All operations go through the flow controller

### State Management

NiFi uses several specialized repositories:
- **FlowFile Repository** - Tracks FlowFile metadata and queues
- **Content Repository** - Stores FlowFile content (default: file-based)
- **Provenance Repository** - Audit trail of data lineage

## Development Guidelines

### Code Style
- Checkstyle rules defined in `checkstyle.xml`
- PMD rules in `pmd-ruleset.xml`
- Run `./mvnw verify -P contrib-check` before submitting changes

### Testing Processors
Use the mock framework from `nifi-mock/`:
```java
TestRunner runner = TestRunners.newTestRunner(MyProcessor.class);
runner.setProperty(PROPERTY, "value");
runner.enqueue("test content");
runner.run();
runner.assertAllFlowFilesTransferred(REL_SUCCESS, 1);
```

### Frontend Development
- Follow Angular style guide
- Use NgRx for state management
- Shared components in `libs/shared/`
- Run `npm run prettier-format` before committing
- **Follow accessibility guidelines** - See [ACCESSIBILITY.md](nifi-frontend/src/main/frontend/ACCESSIBILITY.md)
  - Use semantic HTML elements
  - Add ARIA attributes for screen readers
  - Ensure keyboard navigation works
  - Test with automated tools (`npm run test:e2e -- accessibility-audit.spec.ts`)
  - Maintain WCAG 2.1 Level AA compliance

### Security Considerations
NiFi handles sensitive data - be cautious of:
- Expression Language injection
- XML External Entity (XXE) attacks
- Path traversal in file operations
- SQL injection in database processors
- Deserialization vulnerabilities

## Key Configuration Files

- `nifi-assembly/src/main/resources/conf/` - Application configuration templates
  - `nifi.properties` - Main configuration
  - `bootstrap.conf` - JVM settings
  - `logback.xml` - Logging configuration

## Useful Module Paths

When working with specific functionality:

- **Processor API:** `nifi-framework-api/src/main/java/org/apache/nifi/processor/`
- **Controller Services:** `nifi-framework-api/src/main/java/org/apache/nifi/controller/`
- **Flow Controller:** `nifi-framework-bundle/nifi-framework/nifi-framework-core/src/main/java/org/apache/nifi/controller/`
- **Web API:** `nifi-framework-bundle/nifi-framework/nifi-web/nifi-web-api/src/main/java/org/apache/nifi/web/api/`
- **Canvas (UI):** `nifi-frontend/src/main/frontend/apps/nifi/src/app/pages/flow-designer/`
- create a todo list when working on complex tasks to track progress and remain on track