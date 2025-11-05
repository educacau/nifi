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

import { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility Testing Helper
 *
 * Provides utilities for automated accessibility testing using axe-core.
 * Follows WCAG 2.1 Level AA standards.
 */

export interface A11yViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    helpUrl: string;
    nodes: Array<{
        html: string;
        target: string[];
        failureSummary: string;
    }>;
}

export interface A11yOptions {
    /** WCAG level to test against (A, AA, AAA) */
    wcagLevel?: 'A' | 'AA' | 'AAA';
    /** Rules to disable */
    disableRules?: string[];
    /** Only test specific rules */
    onlyRules?: string[];
    /** Elements to exclude from testing */
    exclude?: string[];
}

/**
 * Run accessibility scan on current page
 *
 * @param page - Playwright Page object
 * @param options - Configuration options
 * @returns Accessibility violations found
 */
export async function checkAccessibility(
    page: Page,
    options: A11yOptions = {}
): Promise<A11yViolation[]> {
    const { wcagLevel = 'AA', disableRules = [], onlyRules = [], exclude = [] } = options;

    let builder = new AxeBuilder({ page })
        .withTags([`wcag2${wcagLevel.toLowerCase()}`, 'wcag21aa', 'best-practice']);

    // Apply exclusions
    if (exclude.length > 0) {
        builder = builder.exclude(exclude);
    }

    // Disable specific rules if needed
    if (disableRules.length > 0) {
        disableRules.forEach((rule) => {
            builder = builder.disableRules([rule]);
        });
    }

    // Only test specific rules if specified
    if (onlyRules.length > 0) {
        builder = builder.options({ runOnly: onlyRules });
    }

    const results = await builder.analyze();

    return results.violations as A11yViolation[];
}

/**
 * Check keyboard navigation for an element
 *
 * @param page - Playwright Page object
 * @param selector - Element selector
 * @returns Whether element can be focused with keyboard
 */
export async function checkKeyboardNavigation(page: Page, selector: string): Promise<boolean> {
    const element = page.locator(selector);
    await element.focus();
    const isFocused = await element.evaluate((el) => el === document.activeElement);
    return isFocused;
}

/**
 * Check if element has proper ARIA attributes
 *
 * @param page - Playwright Page object
 * @param selector - Element selector
 * @param expectedRole - Expected ARIA role
 * @returns Whether element has proper ARIA attributes
 */
export async function checkAriaAttributes(
    page: Page,
    selector: string,
    expectedRole?: string
): Promise<{
    hasRole: boolean;
    role: string | null;
    hasLabel: boolean;
    label: string | null;
}> {
    const element = page.locator(selector);

    const role = await element.getAttribute('role');
    const ariaLabel = await element.getAttribute('aria-label');
    const ariaLabelledBy = await element.getAttribute('aria-labelledby');

    return {
        hasRole: role !== null && (expectedRole ? role === expectedRole : true),
        role,
        hasLabel: ariaLabel !== null || ariaLabelledBy !== null,
        label: ariaLabel || ariaLabelledBy
    };
}

/**
 * Generate accessibility report summary
 *
 * @param violations - Violations found by axe
 * @returns Formatted report
 */
export function generateA11yReport(violations: A11yViolation[]): string {
    if (violations.length === 0) {
        return '✅ No accessibility violations found!';
    }

    const report = ['❌ Accessibility Violations Found:', ''];

    const bySeverity = {
        critical: violations.filter((v) => v.impact === 'critical'),
        serious: violations.filter((v) => v.impact === 'serious'),
        moderate: violations.filter((v) => v.impact === 'moderate'),
        minor: violations.filter((v) => v.impact === 'minor')
    };

    Object.entries(bySeverity).forEach(([severity, items]) => {
        if (items.length > 0) {
            report.push(`\n${severity.toUpperCase()} (${items.length}):`);
            items.forEach((violation) => {
                report.push(`  - ${violation.id}: ${violation.description}`);
                report.push(`    Help: ${violation.help}`);
                report.push(`    URL: ${violation.helpUrl}`);
                report.push(`    Affected nodes: ${violation.nodes.length}`);
            });
        }
    });

    report.push(`\nTotal violations: ${violations.length}`);

    return report.join('\n');
}

/**
 * Assert no critical/serious violations
 * Throws error if critical or serious violations found
 *
 * @param violations - Violations to check
 */
export function assertNoCriticalViolations(violations: A11yViolation[]): void {
    const critical = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');

    if (critical.length > 0) {
        throw new Error(
            `Found ${critical.length} critical/serious accessibility violations:\n` +
                critical.map((v) => `  - ${v.id}: ${v.description}`).join('\n')
        );
    }
}
