# Bug Report Template

Use this format for all bug reports created during testing sessions.

Save to: `reports/<phase>/bug-reports/BUG-<NNN>-<short-description>.md`

Number bugs sequentially within each phase starting from 001.

---

## Template

```markdown
# BUG-<NNN>: <Short descriptive title>

**Phase**: <phase-name>
**Date**: <date>
**Severity**: <CRITICAL | HIGH | MEDIUM | LOW>
**Status**: NEW

---

## Summary

One-sentence description of the bug.

## Severity Justification

Why this severity level was chosen. What's the impact?

## Steps to Reproduce

1. Navigate to <URL or page>
2. <Action>
3. <Action>
4. Observe: <what happens>

## Expected Behavior

What should happen.

## Actual Behavior

What actually happens.

## Screenshots

All screenshots saved to `reports/<phase>/screenshots/`.

| Screenshot | Description |
|------------|-------------|
| `<filename>-before.png` | State before the bug-triggering action |
| `<filename>-after.png` | State showing the bug |
| `<filename>-console.png` | Console errors (if applicable) |

### How screenshots were captured

Screenshots are taken with playwright-cli at key moments:

```bash
# Before the action (baseline)
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-before.png

# After the action (showing the bug)
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-after.png

# Full page capture of a specific element
playwright-cli screenshot <element-ref> --filename=reports/<phase>/screenshots/bug-<NNN>-element.png
```

## Console Errors

Captured via `playwright-cli console`:

```
<paste relevant console output here>
```

## Network Failures

Captured via `playwright-cli network`:

```
<paste relevant failed network requests here>
```

## Environment

- **URL**: <page URL where bug occurs>
- **Browser**: Chromium (playwright-cli default)
- **Viewport**: <size, e.g., 1920x1080>

## Notes

Any additional context, patterns, or hypotheses about root cause.
```

---

## Screenshot Naming Convention

Follow this pattern for all bug-related screenshots:

```
reports/<phase>/screenshots/
├── bug-001-before.png          # State before bug-triggering action
├── bug-001-after.png           # State showing the bug
├── bug-001-console.png         # Console output screenshot (if useful)
├── bug-002-before.png
├── bug-002-after.png
├── bug-002-network-error.png   # Network tab showing failure
└── ...
```

**General screenshot naming rules** (from file-organization conventions):
- Save ALL screenshots to `reports/<phase>/screenshots/`
- Use descriptive lowercase filenames with underscores: `login_success.png`, `dashboard_error.png`
- For bug screenshots, prefix with `bug-<NNN>-`: `bug-003-form-empty-save.png`
- Always use `--filename=` flag with playwright-cli to control the path

## Screenshot Capture Patterns

### Capturing a bug in a form
```bash
# 1. Navigate to the form
playwright-cli goto <form-url>

# 2. Screenshot the initial state
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-initial.png

# 3. Fill fields and trigger the bug
playwright-cli fill <ref> "test data"
playwright-cli click <save-ref>

# 4. Screenshot after save (before reload)
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-after-save.png

# 5. Reload to check persistence
playwright-cli reload

# 6. Screenshot after reload (showing data loss or wrong state)
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-after-reload.png
```

### Capturing a UI/display bug
```bash
# 1. Navigate to the page
playwright-cli goto <page-url>

# 2. Screenshot the broken display
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-display-broken.png

# 3. Optionally resize viewport to show responsive issue
playwright-cli resize 375 812
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-mobile-broken.png
```

### Capturing a console/network error
```bash
# 1. Navigate and trigger the error
playwright-cli goto <page-url>
playwright-cli click <action-ref>

# 2. Capture console output
playwright-cli console
# (paste output into bug report)

# 3. Capture network failures
playwright-cli network
# (paste output into bug report)

# 4. Screenshot the page state when error occurred
playwright-cli screenshot --filename=reports/<phase>/screenshots/bug-<NNN>-error-state.png
```

---

## Severity Guide

| Level | Criteria | Examples |
|-------|----------|---------|
| **CRITICAL** | Data loss, security issue, app crash, blocks core workflow | Form data not saving, authentication bypass, page crashes |
| **HIGH** | Major feature broken, significant UX issue, no workaround | Search not working, navigation broken, API errors |
| **MEDIUM** | Feature partially broken, workaround exists, cosmetic with impact | Display issues, minor data issues, inconsistent behavior |
| **LOW** | Cosmetic, minor UX, edge case | Typos, alignment issues, tooltip missing |
