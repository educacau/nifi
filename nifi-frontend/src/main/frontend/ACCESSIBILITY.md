# Accessibility Guidelines for Apache NiFi Frontend

## Overview

Apache NiFi is committed to providing an accessible user interface that complies with WCAG 2.1 Level AA standards. This document outlines the accessibility guidelines and best practices for developing NiFi frontend components.

## Table of Contents

1. [General Principles](#general-principles)
2. [Semantic HTML](#semantic-html)
3. [ARIA Attributes](#aria-attributes)
4. [Keyboard Navigation](#keyboard-navigation)
5. [Color and Contrast](#color-and-contrast)
6. [Focus Management](#focus-management)
7. [Testing](#testing)
8. [Resources](#resources)

---

## General Principles

### The Four Principles of Accessibility (POUR)

1. **Perceivable**: Information and UI components must be presentable to users in ways they can perceive
2. **Operable**: UI components and navigation must be operable by all users
3. **Understandable**: Information and operation of UI must be understandable
4. **Robust**: Content must be robust enough to be interpreted by various user agents, including assistive technologies

---

## Semantic HTML

### Use Appropriate HTML Elements

Always use semantic HTML elements instead of generic `<div>` or `<span>` when appropriate:

```html
<!-- ✅ Good -->
<nav>
    <button>Menu</button>
</nav>

<!-- ❌ Bad -->
<div>
    <div onclick="handleClick()">Menu</div>
</div>
```

### Common Semantic Elements

- `<nav>` - Navigation sections
- `<main>` - Main content area
- `<header>` - Header sections
- `<footer>` - Footer sections
- `<article>` - Self-contained content
- `<section>` - Thematic grouping of content
- `<aside>` - Tangentially related content
- `<button>` - Clickable buttons
- `<a>` - Links to other pages or sections

---

## ARIA Attributes

### When to Use ARIA

**First Rule of ARIA**: Don't use ARIA if you can use a native HTML element or attribute instead.

### Essential ARIA Attributes

#### role

Define the purpose of an element:

```html
<div role="navigation">
    <!-- Navigation content -->
</div>

<div role="button" tabindex="0">
    Custom Button
</div>
```

#### aria-label

Provide accessible names for elements without visible text:

```html
<!-- For icon buttons -->
<button aria-label="Close dialog">
    <i class="fa fa-times" aria-hidden="true"></i>
</button>

<!-- For navigation regions -->
<nav aria-label="Main navigation">
    <!-- Menu items -->
</nav>
```

#### aria-labelledby and aria-describedby

Reference other elements for labels or descriptions:

```html
<h2 id="dialog-title">Confirmation</h2>
<p id="dialog-desc">Are you sure you want to delete this processor?</p>

<div role="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-desc">
    <!-- Dialog content -->
</div>
```

#### aria-hidden

Hide decorative elements from screen readers:

```html
<button aria-label="Save changes">
    <i class="fa fa-save" aria-hidden="true"></i>
    Save
</button>
```

#### aria-expanded

Indicate expandable/collapsible states:

```html
<button
    [matMenuTriggerFor]="menu"
    aria-label="Open menu"
    aria-haspopup="true"
    [attr.aria-expanded]="menu.menuOpen">
    Menu
</button>
```

#### aria-pressed

Indicate toggle button states:

```html
<button
    [attr.aria-pressed]="isActive"
    (click)="toggle()">
    {{ isActive ? 'Active' : 'Inactive' }}
</button>
```

#### aria-live

Announce dynamic content changes:

```html
<!-- For status messages -->
<div role="status" aria-live="polite">
    {{ statusMessage }}
</div>

<!-- For urgent alerts -->
<div role="alert" aria-live="assertive">
    {{ errorMessage }}
</div>
```

---

## Keyboard Navigation

### Keyboard Accessibility Requirements

All interactive elements must be keyboard accessible:

1. **Tab** - Move forward through interactive elements
2. **Shift+Tab** - Move backward through interactive elements
3. **Enter/Space** - Activate buttons and links
4. **Arrow keys** - Navigate within menus, lists, and tabs
5. **Escape** - Close dialogs and menus

### Implementing Keyboard Navigation

#### tabindex

```html
<!-- tabindex="0" - Include in natural tab order -->
<div role="button" tabindex="0" (click)="action()" (keydown.enter)="action()">
    Custom Button
</div>

<!-- tabindex="-1" - Programmatically focusable but not in tab order -->
<div tabindex="-1" #focusTarget>
    Content to focus programmatically
</div>

<!-- NEVER use positive tabindex values -->
```

#### Keyboard Event Handlers

```typescript
@Component({
    // ...
})
export class MyComponent {
    handleKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.performAction();
        }
        if (event.key === 'Escape') {
            this.closeDialog();
        }
    }
}
```

### Focus Trapping in Dialogs

Dialogs should trap focus until closed:

```typescript
// Angular Material dialogs handle this automatically
// For custom dialogs, ensure focus stays within the dialog

private trapFocus(element: HTMLElement): void {
    const focusableElements = element.querySelectorAll(
        'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    element.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}
```

---

## Color and Contrast

### WCAG 2.1 Level AA Requirements

- **Normal text**: Minimum contrast ratio of 4.5:1
- **Large text** (18pt+ or 14pt bold+): Minimum contrast ratio of 3:1
- **UI components**: Minimum contrast ratio of 3:1

### Don't Rely on Color Alone

```html
<!-- ❌ Bad - Only uses color -->
<span style="color: red;">Error</span>

<!-- ✅ Good - Uses icon and text -->
<span class="error">
    <i class="fa fa-exclamation-circle" aria-hidden="true"></i>
    Error: Invalid input
</span>
```

### Testing Contrast

Use browser DevTools or online tools:
- Chrome DevTools (Inspect > Accessibility tab)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Colour Contrast Analyser](https://www.tpgi.com/color-contrast-checker/)

---

## Focus Management

### Visible Focus Indicators

Ensure focus indicators are clearly visible:

```scss
// Default focus styles
button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
}

// Never remove focus styles without providing alternatives
button:focus {
    outline: none; // ❌ DON'T DO THIS
}
```

### Managing Focus After Actions

```typescript
// After deleting an item, focus the next item or a logical element
deleteItem(index: number): void {
    this.items.splice(index, 1);

    // Focus next item or previous if last was deleted
    const nextIndex = Math.min(index, this.items.length - 1);
    if (nextIndex >= 0) {
        setTimeout(() => {
            const nextButton = document.querySelector(`[data-index="${nextIndex}"]`) as HTMLElement;
            nextButton?.focus();
        });
    }
}

// After opening a dialog, focus the first interactive element
openDialog(): void {
    const dialogRef = this.dialog.open(MyDialogComponent);

    dialogRef.afterOpened().subscribe(() => {
        const firstInput = document.querySelector('input') as HTMLElement;
        firstInput?.focus();
    });
}
```

---

## Testing

### Automated Testing

We use `@axe-core/playwright` for automated accessibility testing:

```typescript
import { test, expect } from '@playwright/test';
import { checkAccessibility, generateA11yReport } from './support/accessibility.helper';

test('page should be accessible', async ({ page }) => {
    await page.goto('/');

    const violations = await checkAccessibility(page, {
        wcagLevel: 'AA'
    });

    console.log(generateA11yReport(violations));

    expect(violations.filter(v => v.impact === 'critical' || v.impact === 'serious')).toHaveLength(0);
});
```

### Manual Testing

#### Keyboard Testing

1. Unplug your mouse
2. Navigate through the application using only keyboard
3. Verify all interactive elements are reachable and usable

#### Screen Reader Testing

**Windows:**
- [NVDA](https://www.nvaccess.org/) (Free)
- JAWS (Commercial)

**macOS:**
- VoiceOver (Built-in: Cmd+F5)

**Testing Checklist:**
- [ ] Can navigate to all interactive elements
- [ ] Form labels are announced correctly
- [ ] Error messages are announced
- [ ] Loading states are announced
- [ ] Dynamic content changes are announced
- [ ] Button purposes are clear
- [ ] Navigation structure makes sense

### Browser Extensions

Install these extensions for quick accessibility checks:
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE](https://wave.webaim.org/extension/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse) (Built into Chrome DevTools)

---

## Component-Specific Guidelines

### Buttons

```html
<!-- ✅ Good -->
<button aria-label="Delete processor">
    <i class="fa fa-trash" aria-hidden="true"></i>
</button>

<!-- ✅ Good -->
<button>
    <i class="fa fa-save" aria-hidden="true"></i>
    Save
</button>

<!-- ❌ Bad - No accessible name -->
<button>
    <i class="fa fa-trash"></i>
</button>
```

### Forms

```html
<!-- ✅ Good - Explicit labels -->
<label for="processor-name">Processor Name</label>
<input id="processor-name" type="text" required />

<!-- ✅ Good - Aria-label -->
<input type="search" aria-label="Search processors" />

<!-- ✅ Good - Error messages -->
<input
    id="email"
    type="email"
    aria-describedby="email-error"
    [attr.aria-invalid]="emailInvalid" />
<span id="email-error" role="alert" *ngIf="emailInvalid">
    Please enter a valid email address
</span>
```

### Data Tables

```html
<table>
    <caption>List of Processors</caption>
    <thead>
        <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Status</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>My Processor</td>
            <td>GenerateFlowFile</td>
            <td>Running</td>
        </tr>
    </tbody>
</table>
```

### Dialogs

```typescript
// Angular Material handles most of this automatically
const dialogRef = this.dialog.open(MyDialogComponent, {
    ariaLabel: 'Edit Processor Configuration',
    ariaDescribedBy: 'dialog-description'
});
```

---

## Resources

### Official Documentation

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [Angular Accessibility Guide](https://angular.dev/best-practices/a11y)
- [Material Design Accessibility](https://m3.material.io/foundations/accessible-design)

### Testing Tools

- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE](https://wave.webaim.org/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [NVDA Screen Reader](https://www.nvaccess.org/)

### Learning Resources

- [Web Accessibility Initiative (WAI)](https://www.w3.org/WAI/)
- [WebAIM](https://webaim.org/)
- [A11y Project](https://www.a11yproject.com/)
- [Deque University](https://dequeuniversity.com/)

---

## Getting Help

If you have questions about accessibility:

1. Check this guide
2. Review [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
3. Ask in the team chat
4. Run automated tests with `npm run test:e2e -- accessibility-audit.spec.ts`

---

## Continuous Improvement

Accessibility is an ongoing commitment. We continuously:

- Add automated accessibility tests for new components
- Conduct regular manual testing with assistive technologies
- Review and update this guide based on feedback and new standards
- Prioritize accessibility fixes in our sprint planning

**Remember**: Every user deserves equal access to Apache NiFi, regardless of ability.
