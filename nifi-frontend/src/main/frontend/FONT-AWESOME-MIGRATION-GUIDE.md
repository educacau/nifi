# Font Awesome Migration Guide

## Overview

This guide details the migration from Font Awesome 4.7 (full CSS import) to @fortawesome/angular-fontawesome (tree-shakeable SVG icons).

**Goal:** Reduce bundle size by 120-140KB by only including the ~70 icons actually used.

## Complete Icon Inventory

Based on codebase analysis, these are ALL the Font Awesome icons currently used in NiFi:

### Core Icons (High Usage)
```typescript
faRefresh,           // Loading states
faInfoCircle,        // Info tooltips
faExclamationTriangle, // Warnings
faCheck,             // Success states
faTimes,             // Close/cancel buttons
faEllipsisV,         // Action menus
faCog,               // Settings
faTrash,             // Delete actions
```

### Action Icons
```typescript
faPlus,              // Add buttons
faPlusSquare,
faPlusSquareO,
faMinus,
faMinusCircle,
faMinusSquare,
faMinusSquareO,
faPowerOff,          // Power controls
faPlug,              // Connection controls
faUpload,            // Upload actions
faDownload,          // Download actions
faRotate90,          // Rotate icon
faCopy,              // Copy actions
faPaste,             // Paste actions
faClone,             // Duplicate actions
faUndo,              // Undo actions
```

### Navigation Icons
```typescript
faArrowLeft,         // Back navigation
faArrowCircleUp,
faArrowCircleDown,
faLongArrowRight,    // Go to/view
faLongArrowLeft,
faLevelUp,           // Breadcrumb navigation
faLevelDown,
faCaretRight,        // Submenu indicators
faExternalLink,      // External links
```

### Status Indicators
```typescript
faBullseye,          // Transmission status
faCircleONotch,      // Loading spinner (not spinning)
faSpin,              // CSS animation class
faExclamationCircle, // Warnings
faCheckCircle,       // Success
faTimesCircle,       // Error
faQuestion,
faQuestionCircle,
faWarning,           // Alias for exclamation-triangle
```

### UI Elements
```typescript
faSearch,            // Search boxes
faSearchPlus,        // Zoom in
faSearchMinus,       // Zoom out
faCompress,          // Collapse/minimize
faExpand,            // Expand/maximize
faWindowMaximize,
faWindowMinimize,
faPaintBrush,        // Color picker
faEraser,            // Clear actions
```

### User/Group Management
```typescript
faUser,              // User icons (not directly used but might be needed)
faUsers,             // User groups
faUserPlus,          // Add user
faKey,               // Credentials/access keys
faShield,            // Security/policies
faSignIn,            // Login
```

### Data/Content Icons
```typescript
faTable,             // Table views
faList,              // List views
faListAlt,           // Alternative list view
faBook,              // Documentation
faStickyNoteO,       // Notes/comments
faComment,           // Comments
faTasks,             // Task lists
faHashtag,           // Tags/identifiers
```

### Flow/Canvas Icons
```typescript
faCubes,             // Process groups
faCompass,           // Navigation
faCrosshairs,        // Centering
faAreaChart,         // Charts/graphs
faBinoculars,        // View/inspect
faCloud,             // Remote process groups
faExchange,          // Connections/exchange
faArrows,            // Move/drag
faHandOUp,           // Selection
```

### Specialized Icons
```typescript
faFlash,             // Priority/quick actions
faGear,              // Configuration (alias for cog)
faCogs,              // Multiple settings
faWrench,            // Tools/utilities
faMedkit,            // Health/diagnostics
faHistory,           // History/provenance
faHourglassEnd,      // Timeout/expiration
faStar,              // Favorites/important
faAsterisk,          // Required fields
faNavicon,           // Menu (hamburger)
faSortDesc,          // Sorting
faAlignCenter,       // Text alignment
```

**Total Unique Icons: ~87 icons**

## Step-by-Step Migration

### Phase 1: Setup (30 minutes)

#### 1.1 Install Dependencies
```bash
cd nifi-frontend/src/main/frontend
npm install --save @fortawesome/fontawesome-svg-core \
                   @fortawesome/free-solid-svg-icons \
                   @fortawesome/angular-fontawesome
```

#### 1.2 Create Icon Library Service

**File:** `libs/shared/src/services/icon-library.service.ts`

```typescript
/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { Injectable } from '@angular/core';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import {
    // Core icons
    faRefresh,
    faInfoCircle,
    faExclamationTriangle,
    faCheck,
    faTimes,
    faEllipsisV,
    faCog,
    faTrash,

    // Action icons
    faPlus,
    faPlusSquare,
    faPlus as faPlusSquareO, // FA5+ uses same icon
    faMinus,
    faMinusCircle,
    faMinusSquare,
    faMinus as faMinusSquareO,
    faPowerOff,
    faPlug,
    faUpload,
    faDownload,
    faCopy,
    faPaste,
    faClone,
    faUndo,

    // Navigation icons
    faArrowLeft,
    faArrowCircleUp,
    faArrowCircleDown,
    faLongArrowAltRight, // FA5 equivalent
    faLongArrowAltLeft,
    faLevelUpAlt,
    faLevelDownAlt,
    faCaretRight,
    faExternalLinkAlt,

    // Status indicators
    faBullseye,
    faCircleNotch,
    faExclamationCircle,
    faCheckCircle,
    faTimesCircle,
    faQuestion,
    faQuestionCircle,

    // UI elements
    faSearch,
    faSearchPlus,
    faSearchMinus,
    faCompress,
    faExpand,
    faWindowMaximize,
    faWindowMinimize,
    faPaintBrush,
    faEraser,

    // User/group management
    faUser,
    faUsers,
    faUserPlus,
    faKey,
    faShield,
    faSignInAlt,

    // Data/content icons
    faTable,
    faList,
    faListAlt,
    faBook,
    faStickyNote,
    faComment,
    faTasks,
    faHashtag,

    // Flow/canvas icons
    faCubes,
    faCompass,
    faCrosshairs,
    faChartArea,
    faBinoculars,
    faCloud,
    faExchangeAlt,
    faArrows,
    faHandPointer,

    // Specialized icons
    faBolt, // FA5 equivalent of flash
    faCogs,
    faWrench,
    faMedkit,
    faHistory,
    faHourglassEnd,
    faStar,
    faAsterisk,
    faBars, // FA5 equivalent of navicon
    faSortDown,
    faAlignCenter
} from '@fortawesome/free-solid-svg-icons';

/**
 * Icon Library Service
 *
 * Registers all Font Awesome icons used throughout the NiFi application.
 * This enables tree-shaking - only registered icons are included in the bundle.
 *
 * To add a new icon:
 * 1. Import it from @fortawesome/free-solid-svg-icons
 * 2. Add it to the library.addIcons() call
 * 3. Use in template: <fa-icon [icon]="['fas', 'icon-name']"></fa-icon>
 */
@Injectable({ providedIn: 'root' })
export class IconLibraryService {
    constructor(library: FaIconLibrary) {
        library.addIcons(
            // Core icons
            faRefresh,
            faInfoCircle,
            faExclamationTriangle,
            faCheck,
            faTimes,
            faEllipsisV,
            faCog,
            faTrash,

            // Action icons
            faPlus,
            faPlusSquare,
            faPlusSquareO,
            faMinus,
            faMinusCircle,
            faMinusSquare,
            faMinusSquareO,
            faPowerOff,
            faPlug,
            faUpload,
            faDownload,
            faCopy,
            faPaste,
            faClone,
            faUndo,

            // Navigation icons
            faArrowLeft,
            faArrowCircleUp,
            faArrowCircleDown,
            faLongArrowAltRight,
            faLongArrowAltLeft,
            faLevelUpAlt,
            faLevelDownAlt,
            faCaretRight,
            faExternalLinkAlt,

            // Status indicators
            faBullseye,
            faCircleNotch,
            faExclamationCircle,
            faCheckCircle,
            faTimesCircle,
            faQuestion,
            faQuestionCircle,

            // UI elements
            faSearch,
            faSearchPlus,
            faSearchMinus,
            faCompress,
            faExpand,
            faWindowMaximize,
            faWindowMinimize,
            faPaintBrush,
            faEraser,

            // User/group management
            faUser,
            faUsers,
            faUserPlus,
            faKey,
            faShield,
            faSignInAlt,

            // Data/content icons
            faTable,
            faList,
            faListAlt,
            faBook,
            faStickyNote,
            faComment,
            faTasks,
            faHashtag,

            // Flow/canvas icons
            faCubes,
            faCompass,
            faCrosshairs,
            faChartArea,
            faBinoculars,
            faCloud,
            faExchangeAlt,
            faArrows,
            faHandPointer,

            // Specialized icons
            faBolt,
            faCogs,
            faWrench,
            faMedkit,
            faHistory,
            faHourglassEnd,
            faStar,
            faAsterisk,
            faBars,
            faSortDown,
            faAlignCenter
        );
    }
}
```

#### 1.3 Import Icon Module in App Module

**File:** `apps/nifi/src/app/app.module.ts`

```typescript
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IconLibraryService } from '@nifi/shared';

@NgModule({
  imports: [
    // ... existing imports
    FontAwesomeModule
  ],
  providers: [
    // ... existing providers
    IconLibraryService // This will auto-register icons
  ]
})
export class AppModule {
  constructor(private iconLibrary: IconLibraryService) {
    // Icons are registered in the service constructor
  }
}
```

### Phase 2: Template Migration (Main effort)

#### 2.1 Icon Name Mapping (FA4 → FA5)

Some icon names changed between Font Awesome 4 and 5:

```typescript
const iconNameMap = {
  // FA4 → FA5
  'circle-o-notch': 'circle-notch',
  'long-arrow-right': 'long-arrow-alt-right',
  'long-arrow-left': 'long-arrow-alt-left',
  'external-link': 'external-link-alt',
  'sign-in': 'sign-in-alt',
  'level-up': 'level-up-alt',
  'level-down': 'level-down-alt',
  'sticky-note-o': 'sticky-note',
  'area-chart': 'chart-area',
  'flash': 'bolt',
  'navicon': 'bars',
  'sort-desc': 'sort-down',
  'hand-o-up': 'hand-pointer',
  'exchange': 'exchange-alt',
  'plus-square-o': 'plus-square', // No outline variant in FA5
  'minus-square-o': 'minus-square',
  'rotate-90': 'rotate-90', // Use transform prop instead
};
```

#### 2.2 Template Migration Patterns

**Pattern 1: Simple Icon**
```html
<!-- Before -->
<i class="fa fa-refresh"></i>

<!-- After -->
<fa-icon [icon]="['fas', 'refresh']"></fa-icon>
```

**Pattern 2: Icon with Spin Animation**
```html
<!-- Before -->
<i class="fa fa-refresh" [class.fa-spin]="loading"></i>

<!-- After -->
<fa-icon [icon]="['fas', 'refresh']" [spin]="loading"></fa-icon>
```

**Pattern 3: Icon with Custom Classes**
```html
<!-- Before -->
<i class="fa fa-info-circle primary-color"></i>

<!-- After -->
<fa-icon [icon]="['fas', 'info-circle']" class="primary-color"></fa-icon>
```

**Pattern 4: Icon with Multiple Classes**
```html
<!-- Before -->
<i class="fa fa-users primary-color mr-3"></i>

<!-- After -->
<fa-icon [icon]="['fas', 'users']" class="primary-color mr-3"></fa-icon>
```

**Pattern 5: Icon with Rotation**
```html
<!-- Before -->
<i class="fa fa-rotate-90 fa-upload primary-color mr-2"></i>

<!-- After -->
<fa-icon [icon]="['fas', 'upload']" [rotate]="90" class="primary-color mr-2"></fa-icon>
```

**Pattern 6: Icon Button**
```html
<!-- Before -->
<button>
  <i class="fa fa-plus"></i> Add
</button>

<!-- After -->
<button>
  <fa-icon [icon]="['fas', 'plus']"></fa-icon> Add
</button>
```

**Pattern 7: Icon in TypeScript (rare)**
```typescript
// Before
return 'transmitting success-color-variant fa fa-bullseye';

// After
// Return just the classes, handle icon in template
return 'transmitting success-color-variant';
// Template: <fa-icon [icon]="['fas', 'bullseye']" [class]="statusClass"></fa-icon>
```

#### 2.3 Automated Migration Script

**File:** `scripts/migrate-font-awesome.js`

```javascript
const fs = require('fs');
const path = require('path');
const glob = require('glob');

const iconNameMap = {
  'circle-o-notch': 'circle-notch',
  'long-arrow-right': 'long-arrow-alt-right',
  'long-arrow-left': 'long-arrow-alt-left',
  'external-link': 'external-link-alt',
  'sign-in': 'sign-in-alt',
  'level-up': 'level-up-alt',
  'level-down': 'level-down-alt',
  'sticky-note-o': 'sticky-note',
  'area-chart': 'chart-area',
  'flash': 'bolt',
  'navicon': 'bars',
  'sort-desc': 'sort-down',
  'hand-o-up': 'hand-pointer',
  'exchange': 'exchange-alt',
  'plus-square-o': 'plus-square',
  'minus-square-o': 'minus-square',
};

function migrateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;
  let warnings = [];

  // Pattern 1: Simple icon
  // <i class="fa fa-refresh"></i>
  const simplePattern = /<i\s+class="fa fa-([a-z-]+)"\s*><\/i>/g;
  content = content.replace(simplePattern, (match, iconName) => {
    changed = true;
    const mappedName = iconNameMap[iconName] || iconName;
    return `<fa-icon [icon]="['fas', '${mappedName}']"></fa-icon>`;
  });

  // Pattern 2: Icon with spin
  // <i class="fa fa-refresh" [class.fa-spin]="loading"></i>
  const spinPattern = /<i\s+class="fa fa-([a-z-]+)"\s+\[class\.fa-spin\]="([^"]+)"\s*><\/i>/g;
  content = content.replace(spinPattern, (match, iconName, condition) => {
    changed = true;
    const mappedName = iconNameMap[iconName] || iconName;
    return `<fa-icon [icon]="['fas', '${mappedName}']" [spin]="${condition}"></fa-icon>`;
  });

  // Pattern 3: Icon with additional classes
  // <i class="fa fa-info-circle primary-color"></i>
  const classPattern = /<i\s+class="fa fa-([a-z-]+)\s+([^"]+)"\s*><\/i>/g;
  content = content.replace(classPattern, (match, iconName, additionalClasses) => {
    if (additionalClasses.includes('fa-spin') || additionalClasses.includes('fa-rotate')) {
      return match; // Skip, will be handled by other patterns
    }
    changed = true;
    const mappedName = iconNameMap[iconName] || iconName;
    return `<fa-icon [icon]="['fas', '${mappedName}']" class="${additionalClasses}"></fa-icon>`;
  });

  // Pattern 4: Icon with rotation
  // <i class="fa fa-rotate-90 fa-upload primary-color mr-2"></i>
  const rotatePattern = /<i\s+class="([^"]*)fa-rotate-(\d+)([^"]*)fa-([a-z-]+)([^"]*)"\s*><\/i>/g;
  content = content.replace(rotatePattern, (match, before, degrees, middle, iconName, after) => {
    changed = true;
    const mappedName = iconNameMap[iconName] || iconName;
    const otherClasses = (before + middle + after).replace(/fa\s+/g, '').trim();
    const classAttr = otherClasses ? ` class="${otherClasses}"` : '';
    return `<fa-icon [icon]="['fas', '${mappedName}']" [rotate]="${degrees}"${classAttr}></fa-icon>`;
  });

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Migrated: ${filePath}`);
    if (warnings.length > 0) {
      warnings.forEach(w => console.log(`  ⚠️  ${w}`));
    }
  }

  return changed;
}

// Find all HTML files
glob('apps/nifi/src/**/*.html', (err, files) => {
  if (err) {
    console.error('Error finding files:', err);
    return;
  }

  let migratedCount = 0;
  files.forEach(file => {
    if (migrateFile(file)) {
      migratedCount++;
    }
  });

  console.log(`\nMigration complete: ${migratedCount} files updated`);
  console.log('\nNext steps:');
  console.log('1. Review changes: git diff');
  console.log('2. Run tests: npm run test');
  console.log('3. Run app locally and verify icons render');
  console.log('4. Fix any remaining icons manually');
});
```

### Phase 3: Cleanup (15 minutes)

#### 3.1 Remove Old Font Awesome Import

**File:** `apps/nifi/src/styles.scss`

```scss
// DELETE THIS LINE:
// @use 'font-awesome';
```

#### 3.2 Uninstall Old Package

```bash
npm uninstall font-awesome
```

#### 3.3 Update Package Lock
```bash
npm install
```

### Phase 4: Testing

#### 4.1 Visual Regression Testing
- Take screenshots of key pages before migration
- Take screenshots after migration
- Compare to ensure icons render correctly

#### 4.2 Manual Testing Checklist
- [ ] All icons render correctly on flow canvas
- [ ] Loading spinners work
- [ ] Menu icons display properly
- [ ] Toolbar icons functional
- [ ] Settings page icons correct
- [ ] Summary page icons correct
- [ ] User management icons correct
- [ ] All tooltips with icons work

#### 4.3 Build Size Verification
```bash
npm run build:analyze
```

Expected results:
- Chunk sizes reduced by 120-140KB
- Font files no longer in bundle
- Only SVG icon definitions included

## Icon Reference Chart

For developers needing to add new icons:

```typescript
// In template:
<fa-icon [icon]="['fas', 'icon-name']"></fa-icon>

// With spin:
<fa-icon [icon]="['fas', 'spinner']" [spin]="true"></fa-icon>

// With size:
<fa-icon [icon]="['fas', 'home']" size="2x"></fa-icon>

// With rotation:
<fa-icon [icon]="['fas', 'shield']" [rotate]="90"></fa-icon>

// With custom class:
<fa-icon [icon]="['fas', 'check']" class="success-color"></fa-icon>
```

## Troubleshooting

### Icon not displaying?
1. Check if icon is registered in `IconLibraryService`
2. Verify icon name (FA4 vs FA5 naming)
3. Check console for errors

### Icon too small/large?
Use the `size` property:
```html
<fa-icon [icon]="['fas', 'home']" size="lg"></fa-icon>
```

### Need a new icon?
1. Find icon on fontawesome.com
2. Import in `IconLibraryService`
3. Add to `library.addIcons()`
4. Use in template

## Rollback Plan

If issues arise:

1. Restore old Font Awesome:
   ```bash
   npm install font-awesome@4.7.0
   ```

2. Restore styles.scss:
   ```scss
   @use 'font-awesome';
   ```

3. Revert HTML changes:
   ```bash
   git checkout -- apps/nifi/src/**/*.html
   ```

## Estimated Timeline

- Phase 1 (Setup): 30 minutes
- Phase 2 (Migration): 6-8 hours
- Phase 3 (Cleanup): 15 minutes
- Phase 4 (Testing): 2-3 hours

**Total: 9-12 hours**

## Success Metrics

- ✓ Bundle size reduced by 120-140KB
- ✓ All icons render correctly
- ✓ All tests pass
- ✓ No visual regressions
- ✓ Tree-shaking enabled (only used icons in bundle)
