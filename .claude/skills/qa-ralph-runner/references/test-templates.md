# Test Checklist Templates

**IMPORTANT**: These are FORMAT templates, not content templates. You must ALWAYS discover the actual app content first using Playwright (Step 3 in the main skill) and fill in real names.

**NEVER use generic names like "Form 1", "Form 2".** Always use the actual names from the app.

---

## How to Use These Templates

1. Open the app with Playwright and login (Step 2)
2. Navigate to the section being tested (Step 3)
3. Discover what's actually there — take snapshots, scroll, click into things
4. Use the format below but fill in REAL names from what you found

---

## Smoke Test Format (~8 items)

```markdown
# Progress Tracker - Smoke Test

**Phase**: <phase-name>
**Date**: <date>
**App**: <app-url>

## Checklist

- [ ] Login: Navigate to app, enter credentials, verify successful login
- [ ] Dashboard: Verify dashboard loads, no console errors, screenshot
- [ ] <Discovered section 1>: Open, verify it renders with data
- [ ] <Discovered section 2>: Open one record, verify detail view works
- [ ] <Discovered form>: Open one form, fill a field, save, reload, verify
- [ ] Navigation: Click through all main nav links, no broken pages
- [ ] Console health: Aggregate unique console errors across visited pages
- [ ] Logout: Log out, verify redirect to login page
```

---

## Forms Testing Format (~15+ items, depends on discovery)

```markdown
# Progress Tracker - Forms Testing

**Phase**: <phase-name>
**Date**: <date>
**App**: <app-url>
**Forms discovered**: <list all real form names found during Step 3>

## Checklist

### <Real Form Name 1> (discovered fields: <list actual field names and types>)
- [ ] Fill all fields with test data
- [ ] Save form, screenshot saved state
- [ ] Reload page, verify which fields persisted
- [ ] Document: which field types kept data vs lost data
- [ ] Screenshot after reload

### <Real Form Name 2> (discovered fields: <list actual field names and types>)
- [ ] Fill all fields with test data
- [ ] Save, reload, verify persistence
- [ ] Document field type results

(Repeat for EVERY form discovered — use real names)

### Cross-Form Patterns
- [ ] Summarize field-type persistence matrix across all forms
- [ ] Document any field types that ALWAYS fail to persist
- [ ] Test form validation: try saving empty/incomplete forms

### Wrap-up
- [ ] Write field-type compatibility report
- [ ] Document severity of any persistence failures
```

---

## Regression Testing Format (~20 items)

```markdown
# Progress Tracker - Regression Testing

**Phase**: <phase-name>
**Date**: <date>
**App**: <app-url>
**Previous phases reviewed**: <list>

## Checklist

### Known Bugs Re-verification
(Read from reports/phase-*/bug-reports/*.md — use actual bug titles)

- [ ] <BUG-001 actual title>: Follow original steps, check if fixed
- [ ] <BUG-002 actual title>: Follow original steps, check if fixed
(Add all known bugs with real titles)

### New Issue Discovery
- [ ] During regression, log any NEW bugs found
- [ ] Check console errors in all re-tested areas

### Summary
- [ ] Create regression table: Bug ID | Previous Status | Current Status
```

---

## Full App Coverage Format (~50+ items, depends on discovery)

```markdown
# Progress Tracker - Full App Coverage

**Phase**: <phase-name>
**Date**: <date>
**App**: <app-url>
**Sections discovered**: <list all real section names from nav>

## Checklist

### Authentication
- [ ] Login with valid credentials
- [ ] Check user profile displays correctly

### <Real Section Name 1> (discovered during app exploration)
- [ ] Open section, verify data loads
- [ ] Test key interactions discovered
- [ ] Screenshot current state
- [ ] Check console for errors

### <Real Section Name 2>
- [ ] Open section, verify data loads
- [ ] Test key interactions
- [ ] Screenshot and check console

(Repeat for EVERY section discovered in the app)

### Forms (use real form names from discovery)
- [ ] <Real Form Name>: fill, save, reload, verify
(Repeat for each form)

### Navigation & UX
- [ ] Click every nav link, verify no broken pages
- [ ] Test browser back/forward
- [ ] Test direct URL navigation

### Error Handling
- [ ] Navigate to invalid URLs
- [ ] Test form save with empty required fields
- [ ] Aggregate all console errors and failed network requests

### Wrap-up
- [ ] Write testing summary
- [ ] Write completion report with recommendations
```

---

## Guidelines for Writing Checklist Items

- Start with a verb: "Open", "Fill", "Navigate", "Verify", "Check", "Test"
- Include what success looks like: "verify data loads", "check no console errors"
- One testable action per item
- Use REAL names from the app — never generic placeholders
- Include screenshot instructions for visual evidence
