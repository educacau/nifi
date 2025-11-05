#!/bin/bash

# Licensed to the Apache Software Foundation (ASF) under one or more
# contributor license agreements.  See the NOTICE file distributed with
# this work for additional information regarding copyright ownership.
# The ASF licenses this file to You under the Apache License, Version 2.0
# (the "License"); you may not use this file except in compliance with
# the License.  You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

###############################################################################
# D3 Import Migration Script
#
# This script migrates D3 imports from the full library import to selective
# imports using the centralized d3-imports.ts module.
#
# Usage:
#   ./scripts/migrate-d3-imports.sh [--dry-run] [file1 file2 ...]
#
# Options:
#   --dry-run   Show what would be changed without making changes
#   [files]     Specific files to migrate (otherwise migrates all)
#
# Examples:
#   ./scripts/migrate-d3-imports.sh --dry-run
#   ./scripts/migrate-d3-imports.sh apps/nifi/src/app/pages/flow-designer/service/canvas-utils.service.ts
#   ./scripts/migrate-d3-imports.sh
###############################################################################

set -e

DRY_RUN=false
FILES=()

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    *)
      FILES+=("$1")
      shift
      ;;
  esac
done

# If no files specified, find all files with D3 imports
if [ ${#FILES[@]} -eq 0 ]; then
  echo "Finding all files with D3 imports..."
  FILES=($(grep -rl "import \* as d3 from 'd3'" apps/nifi/src --include="*.ts" --exclude="*.spec.ts"))
fi

echo "Found ${#FILES[@]} files to migrate"
echo ""

# Counters
MIGRATED=0
SKIPPED=0
ERRORS=0

for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "⚠️  File not found: $file"
    ((ERRORS++))
    continue
  fi

  # Check if file has D3 import
  if ! grep -q "import \* as d3 from 'd3'" "$file"; then
    echo "⏭️  Skipping (no D3 import): $file"
    ((SKIPPED++))
    continue
  fi

  echo "Processing: $file"

  if [ "$DRY_RUN" = true ]; then
    echo "  [DRY RUN] Would replace:"
    echo "    import * as d3 from 'd3';"
    echo "  with:"
    echo "    import { select, selectAll, pointer, extent, curveLinear, line, zoomIdentity, zoom } from '@nifi/shared/utils/d3-imports';"
    echo ""
    echo "  [DRY RUN] Would replace d3.methodName() calls with methodName() calls"
  else
    # Create backup
    cp "$file" "$file.bak"

    # Step 1: Replace the import statement
    sed -i "s|import \* as d3 from 'd3';|import { select, selectAll, pointer, extent, curveLinear, line, zoomIdentity, zoom, zoomTransform, min, max } from '@nifi/shared/utils/d3-imports';|g" "$file"

    # Step 2: Replace d3.method calls with direct method calls
    sed -i 's/d3\.select(/select(/g' "$file"
    sed -i 's/d3\.selectAll(/selectAll(/g' "$file"
    sed -i 's/d3\.pointer(/pointer(/g' "$file"
    sed -i 's/d3\.extent(/extent(/g' "$file"
    sed -i 's/d3\.min(/min(/g' "$file"
    sed -i 's/d3\.max(/max(/g' "$file"
    sed -i 's/d3\.curveLinear/curveLinear/g' "$file"
    sed -i 's/d3\.line(/line(/g' "$file"
    sed -i 's/d3\.zoomIdentity/zoomIdentity/g' "$file"
    sed -i 's/d3\.zoom(/zoom(/g' "$file"
    sed -i 's/d3\.zoomTransform(/zoomTransform(/g' "$file"

    # Step 3: Replace type annotations
    sed -i 's/d3\.Selection</Selection</g' "$file"
    sed -i 's/d3\.ZoomBehavior</ZoomBehavior</g' "$file"
    sed -i 's/d3\.ZoomTransform</ZoomTransform</g' "$file"

    echo "  ✅ Migrated successfully"
    echo "     Backup saved to: $file.bak"
    ((MIGRATED++))
  fi

  echo ""
done

echo "============================================"
echo "Migration Summary"
echo "============================================"
echo "Total files processed: ${#FILES[@]}"
echo "Migrated: $MIGRATED"
echo "Skipped: $SKIPPED"
echo "Errors: $ERRORS"
echo ""

if [ "$DRY_RUN" = true ]; then
  echo "This was a dry run. No files were modified."
  echo "Run without --dry-run to apply changes."
else
  echo "Migration complete!"
  echo ""
  echo "Next steps:"
  echo "1. Review the changes: git diff"
  echo "2. Run tests: npm run test"
  echo "3. Build and check bundle size: npm run build:analyze"
  echo "4. If everything looks good, commit the changes"
  echo "5. If there are issues, restore from backups: find . -name '*.bak' -exec bash -c 'mv \"\$0\" \"\${0%.bak}\"' {} \\;"
fi

echo ""
echo "Files with backups (in case of issues):"
find . -name "*.ts.bak" | wc -l
echo ""
