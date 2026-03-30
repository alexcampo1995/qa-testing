# Ralph Loop Prompt Patterns for QA Testing

## IMPORTANT RULES

1. **NEVER hardcode credentials** in the prompt. Always reference .env variable names (APP_LOGIN_EMAIL, etc.) and instruct Claude to read .env at runtime.
2. **NEVER use backticks or code fences** in the prompt text that gets stored in the state file. The stop hook feeds this back as plain text — backticks break bash parsing. Use plain text with numbered steps instead.
3. **Write the state file directly** instead of calling /ralph-loop:ralph-loop — see Step 4 in the main SKILL.md.

## Prompt Structure Template

When building a Ralph Loop prompt for QA testing, use this structure. Replace <phase> with the actual phase name. The CHECKLIST section must contain REAL form/page names discovered during Step 3 (app exploration) — never generic placeholders.

This entire block goes into the state file as the prompt.

---

You are running an extended QA testing session. The checklist below was built from actual app discovery — these are real names and field types found in the app.

CRITICAL RULE: Each iteration, test exactly ONE checklist item, then STOP. Do not try to test everything in one turn. The Ralph Loop will restart you automatically to test the next item. This is how the loop runs for hours — one item per iteration.

SETUP (Every Iteration)

1. Read reports/<phase>/PROGRESS-TRACKER.md to see what has been done and what is next.
2. Read .env to get login credentials (APP_BASE_URL, APP_LOGIN_EMAIL, APP_LOGIN_PASSWORD, APP_TENANT).
3. Check if a browser is open by running: playwright-cli list
   - If NO browser is open:
     a. Run: playwright-cli open (use the URL from APP_BASE_URL in .env)
     b. Take a snapshot to find the login form element refs
     c. Fill email field with the value from APP_LOGIN_EMAIL in .env
     d. Fill password field with the value from APP_LOGIN_PASSWORD in .env
     e. Click the login button
     f. If tenant selection appears, select the tenant from APP_TENANT in .env
     g. Take a screenshot: playwright-cli screenshot --filename=reports/<phase>/screenshots/login_confirmed.png
   - If login fails, try closing the browser and reopening up to 3 times.
   - If still failing, document the failure and skip to next testable item.

TEST

Pick the FIRST unchecked - [ ] item from PROGRESS-TRACKER.md. For that item:

1. Navigate to the relevant page using playwright-cli goto or by clicking nav elements.
2. Take a snapshot to understand the page structure.
3. Interact with all testable elements:
   - Fill text inputs using playwright-cli fill
   - Click buttons using playwright-cli click
   - Select dropdowns using playwright-cli select
   - Check checkboxes using playwright-cli check
4. Take a named screenshot as evidence:
   playwright-cli screenshot --filename=reports/<phase>/screenshots/<descriptive_name>.png
5. Check browser console for errors: playwright-cli console
6. Check network for failed requests: playwright-cli network
7. Note what works and what fails.

DOCUMENT

After testing each item:

1. Update PROGRESS-TRACKER.md:
   - Change - [ ] to - [x] for the completed item
   - Add a one-line result like: - [x] Item name - PASS/FAIL: brief description

2. If a bug is found, create a bug report:
   - File: reports/<phase>/bug-reports/BUG-<NNN>-<short-description>.md
   - Include: Title, Severity, Steps to Reproduce, Expected vs Actual, Screenshot path, Console errors

3. Count completed vs total items and note progress.

ERROR RECOVERY

- Session expired: Close browser, reopen, re-login using SETUP steps.
- Browser crashed: Run playwright-cli close-all then reopen.
- Page will not load: Wait 5 seconds, try reload. If still broken, mark test as - [SKIP] with reason.
- Element not found: Take snapshot, try scrolling (playwright-cli mousewheel 0 500), try again. If still not found, mark - [SKIP].
- 3 consecutive skips: Close browser (playwright-cli close-all), reopen, re-login, try next item.

COMPLETION

When ALL items in PROGRESS-TRACKER.md are marked [x] or [SKIP]:

1. Write reports/<phase>/testing-summary.md with:
   - Total items tested, passed, failed, skipped
   - List of bugs found with severity
   - Key findings and patterns
   - Recommendations

2. Write reports/<phase>/completion-report.md with:
   - Executive summary
   - Statistics table
   - Risk assessment
   - Next steps

3. Output: <promise>ALL TESTS COMPLETE</promise>

If 80%+ items are done and remaining items are all blocked/skipped, you may write the summary and output the completion promise.

CHECKLIST

(Paste the real checklist from PROGRESS-TRACKER.md here — built from actual app discovery in Step 3, with real form names and field types)

---

## Prompt Construction Tips

### Keep each test item specific and actionable
Good: - [ ] Open patient list, verify 11,000+ patients load, screenshot the list
Bad: - [ ] Test patients

### Include field-type awareness for form testing
- [ ] Form X: Fill ALL field types (text, numeric, dropdown, checkbox, button) then save the form, reload the page, and verify each field type persisted. Screenshot before save and after reload.

### Include context from previous phases (ONLY for regression runs)
Note: Phase 1 found these bugs - re-verify if they still exist:
- BUG-001: Search API 404 on /api/search endpoint
- BUG-002: CopilotKit connection refused (localhost reference in production)

### Set clear skip criteria
If a test is blocked (page will not load, element missing, login fails), mark it [SKIP] with a reason and move to the next item. Do NOT spend more than 3 minutes retrying a single test.

## Iteration Sizing Guide

| Scope | Checklist Items | max_iterations | Estimated Time |
|-------|----------------|----------------|----------------|
| Smoke test | 8 | 12 | ~30 min |
| Single section | 12-15 | 20 | ~1 hour |
| Regression | 20 | 30 | ~1.5 hours |
| Multi-section | 30-35 | 45 | ~2.5 hours |
| Full app | 50+ | 60-75 | ~4+ hours |

Rule of thumb: set max_iterations to ~1.5x the checklist item count to allow for retries and setup overhead.
