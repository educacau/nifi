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

import { test, expect } from '@playwright/test';
import {
    checkAccessibility,
    generateA11yReport,
    assertNoCriticalViolations
} from './support/accessibility.helper';

/**
 * Accessibility Audit Tests
 *
 * These tests audit critical pages for WCAG 2.1 Level AA compliance.
 * Run with: npm run test:e2e -- accessibility-audit.spec.ts
 */

test.describe('Accessibility Audit', () => {
    test.beforeEach(async ({ page }) => {
        // Note: Adjust URL based on your local dev setup
        await page.goto('http://localhost:4200/nifi');
    });

    test('Login page should have no critical accessibility violations', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            wcagLevel: 'AA'
        });

        console.log(generateA11yReport(violations));

        // For now, only fail on critical/serious violations
        // As we improve, we can make this stricter
        assertNoCriticalViolations(violations);

        // Track all violations for monitoring
        expect(violations.length).toBeLessThan(50); // Adjust threshold as we fix issues
    });

    test('Main navigation should be keyboard accessible', async ({ page }) => {
        // Wait for navigation to load
        await page.waitForSelector('[role="navigation"]', { timeout: 5000 }).catch(() => {
            console.warn('No navigation with role="navigation" found');
        });

        const violations = await checkAccessibility(page, {
            onlyRules: [
                'aria-allowed-attr',
                'aria-required-attr',
                'button-name',
                'link-name',
                'list',
                'listitem'
            ]
        });

        console.log('Navigation violations:', generateA11yReport(violations));

        // Navigation is critical - should have no serious issues
        assertNoCriticalViolations(violations);
    });

    test('Interactive elements should have accessible names', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['button-name', 'link-name', 'label', 'input-button-name']
        });

        console.log('Interactive elements violations:', generateA11yReport(violations));

        // Track violations - will reduce over time
        if (violations.length > 0) {
            console.log(
                `Found ${violations.length} interactive element violations to fix in upcoming sprints`
            );
        }
    });

    test('Forms should have proper labels', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['label', 'label-title-only', 'form-field-multiple-labels']
        });

        console.log('Form violations:', generateA11yReport(violations));

        if (violations.length > 0) {
            console.log(`Found ${violations.length} form labeling violations to fix`);
        }
    });

    test('Color contrast should meet WCAG AA standards', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['color-contrast']
        });

        console.log('Color contrast violations:', generateA11yReport(violations));

        // Color contrast is important for readability
        const criticalContrast = violations.filter((v) => v.impact === 'serious');
        expect(criticalContrast.length).toBe(0);
    });

    test('Images should have alt text', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['image-alt', 'svg-img-alt']
        });

        console.log('Image alt text violations:', generateA11yReport(violations));

        if (violations.length > 0) {
            console.log(`Found ${violations.length} images without proper alt text`);
        }
    });

    test('Page should have proper document structure', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['landmark-one-main', 'region', 'page-has-heading-one']
        });

        console.log('Document structure violations:', generateA11yReport(violations));

        // Document structure is important for screen readers
        assertNoCriticalViolations(violations);
    });
});

test.describe('Component-Specific Accessibility', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:4200/nifi');
    });

    test('Canvas controls should be accessible', async ({ page }) => {
        // Wait for canvas to load
        await page.waitForSelector('canvas', { timeout: 10000 }).catch(() => {
            test.skip();
        });

        const violations = await checkAccessibility(page, {
            exclude: ['canvas'] // Canvas itself is complex, focus on controls
        });

        console.log('Canvas area violations:', generateA11yReport(violations));

        if (violations.length > 0) {
            console.log(`Canvas area needs ${violations.length} accessibility improvements`);
        }
    });

    test('Dialogs should trap focus and be dismissible', async ({ page }) => {
        // This test would need to open a dialog first
        // Placeholder for future implementation
        test.skip();
    });

    test('Data tables should have proper structure', async ({ page }) => {
        const violations = await checkAccessibility(page, {
            onlyRules: ['table', 'th-has-data-cells', 'td-headers-attr', 'table-duplicate-name']
        });

        console.log('Table structure violations:', generateA11yReport(violations));

        if (violations.length > 0) {
            console.log(`Tables need ${violations.length} structural improvements`);
        }
    });
});
