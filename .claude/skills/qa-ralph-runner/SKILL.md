---
name: qa-ralph-runner
description: >
  Launch extended, hours-long QA testing sessions that run autonomously using Ralph Loop and Playwright.
  Use when the user wants to run comprehensive testing, regression testing, form testing, or any
  sustained browser-based QA session. Combines playwright-cli for browser automation, structured
  reporting via file-organization conventions, .env-based login, and Ralph Loop for iterative execution.
  Trigger on: "run tests for hours", "full QA test", "test everything", "ralph test", "extended testing",
  "smoke test", "regression test", "test all forms".
---

# QA Ralph Runner

Orchestrate autonomous, hours-long QA testing sessions by combining Ralph Loop with Playwright CLI.

## How to Use

Just tell Claude what to test in plain English. **Do NOT call `/ralph-loop:ralph-loop` directly** — that passes a bare prompt with no context and won't work.

Good (triggers this skill automatically):
```
> Test all forms for data persistence
> Full QA test on the app
> Quick smoke test
```

Bad (bypasses this skill, loops a bare prompt):
```
> /ralph-loop:ralph-loop "Test all forms"
```

This skill will automatically build the full structured prompt, create the phase folder, and launch Ralph Loop.

## How It Works

```
You define scope → Open app, discover what exists → Build checklist from real UI → Ralph Loop tests it for hours
```

## Workflow

### Step 1: Gather Scope and Setup

**First, determine the run type:**

| User says | Run type | Read old reports? |
|-----------|----------|-------------------|
| "test forms", "full QA", "smoke test", "test everything" | **FRESH** | NO — start clean |
| "check if bugs are fixed", "regression", "verify fixes" | **REGRESSION** | YES — read old bug-reports/ |

**IMPORTANT**: For FRESH runs, do NOT read files from previous phase folders.

Read `.env` for app credentials. Auto-increment phase name from existing folders in `reports/`.

Create the phase directory:
```bash
mkdir -p reports/<phase-name>/bug-reports
mkdir -p reports/<phase-name>/screenshots
```

### Step 2: Open App and Login

**Do this BEFORE building any checklist.** You must see the app first.

1. Run: playwright-cli open <APP_BASE_URL from .env>
2. Take a snapshot to find the login form
3. Fill email and password from .env values
4. Click login button
5. Handle tenant selection if needed
6. Take screenshot: reports/<phase>/screenshots/login_confirmed.png
7. Wait for the dashboard/main page to fully load

### Step 3: Discover What to Test

**This is the critical step.** Navigate to the section the user asked about and discover what's actually there.

1. Navigate to the section (e.g., Blueprint, Forms, Settings — whatever the user specified)
2. Take a snapshot to see the page structure
3. Scroll through and identify ALL items:
   - Actual form names, section names, tab names
   - What field types exist (text inputs, dropdowns, checkboxes, buttons, numeric fields)
   - How many forms/pages/sections there are
4. Click into each form briefly to see its fields — take snapshots
5. Take screenshots of each discovered item for reference
6. Write down everything you found

**You are building a real inventory of the app, not guessing.**

### Step 4: Build Checklist from Discovery

Now that you know what actually exists, create the PROGRESS-TRACKER.md with real names:

Write `reports/<phase>/PROGRESS-TRACKER.md` with checklist items based on what you discovered. Each item should reference:
- The actual form/page name as it appears in the UI
- The actual field names and types you saw
- Specific test actions relevant to those fields

Example (using real names found in Step 3):
```
### Patient Demographics Form
- [ ] Fill all fields: First Name (text), Last Name (text), DOB (date picker), Gender (dropdown), SSN (numeric)
- [ ] Save form, reload page, verify all fields persisted
- [ ] Check numeric fields specifically (known issue area)

### Insurance Information Form
- [ ] Fill all fields: Carrier (dropdown), Policy Number (text), Group ID (text)
- [ ] Save form, reload, verify persistence
```

**NEVER use generic names like "Form 1", "Form 2"** — always use the real names from the app.

### Step 5: Activate Ralph Loop

**THIS STEP IS MANDATORY. You MUST activate Ralph Loop before your turn ends. Do NOT skip this step. Do NOT do all the testing yourself in one turn — that defeats the purpose. The loop is what makes testing run for hours autonomously.**

**Do NOT call `/ralph-loop:ralph-loop`** — write the state file directly.

1. Read the prompt template from [references/ralph-loop-patterns.md](references/ralph-loop-patterns.md)
2. Fill in the phase name and insert your real checklist from Step 4
3. Reference .env variables by name — **NEVER hardcode credentials**
4. Do NOT use backticks or code fences in the prompt text

Write `.claude/ralph-loop.local.md`:

```
---
active: true
iteration: 1
session_id:
max_iterations: <N>
completion_promise: "ALL TESTS COMPLETE"
started_at: "<current UTC timestamp>"
---

<full prompt with SETUP/TEST/DOCUMENT/ERROR RECOVERY/COMPLETION sections>
```

**IMPORTANT**: After writing the state file, STOP. Do not continue testing. Tell the user "Ralph Loop is active" and let the loop take over. The stop hook will catch your exit and feed the prompt back, starting the autonomous loop. Each iteration should test ONE checklist item, then exit so the loop restarts fresh.

### Step 6: Monitor

Tell the user:
- Watch the browser for real-time testing
- Check `reports/<phase>/PROGRESS-TRACKER.md` anytime
- Run `/ralph-loop:cancel-ralph` to stop early

## Login Flow

Read credentials from `.env`:

```bash
source .env
# $APP_BASE_URL, $APP_LOGIN_URL, $APP_LOGIN_EMAIL, $APP_LOGIN_PASSWORD, $APP_TENANT
```

In the Ralph Loop prompt, include this login sequence:

```
1. playwright-cli open $APP_LOGIN_URL
2. Wait for login page to load (snapshot to find form refs)
3. playwright-cli fill <email-ref> "$APP_LOGIN_EMAIL"
4. playwright-cli fill <password-ref> "$APP_LOGIN_PASSWORD"
5. playwright-cli click <login-button-ref>
6. If tenant selection appears, select "$APP_TENANT"
7. playwright-cli screenshot --filename=reports/<phase>/screenshots/login_confirmed.png
```

If login fails, retry up to 3 times. If still failing, document and move on.

## Bug Report Format

When a bug is found during testing, create a file following the template in [references/bug-report-template.md](references/bug-report-template.md).

Save to: `reports/<phase>/bug-reports/BUG-<NNN>-<short-description>.md`

## Playwright Commands Quick Reference

**Navigate & interact:**
```bash
playwright-cli open <url>          # Open browser
playwright-cli goto <url>          # Navigate
playwright-cli click <ref>         # Click element
playwright-cli fill <ref> "text"   # Fill input
playwright-cli select <ref> "val"  # Select dropdown
playwright-cli check <ref>         # Check checkbox
playwright-cli press Enter         # Press key
playwright-cli snapshot            # Get page state
```

**Evidence & debugging:**
```bash
playwright-cli screenshot --filename=path.png   # Screenshot
playwright-cli console                           # Console errors
playwright-cli network                           # Network requests
playwright-cli eval "document.title"             # Run JS
```

**Session management:**
```bash
playwright-cli list                # List open browsers
playwright-cli close               # Close browser
playwright-cli close-all           # Close all browsers
playwright-cli resize 1366 768     # Change viewport
playwright-cli reload              # Reload page
playwright-cli go-back             # Go back
```

## Examples

### Example 1: Test all forms
```
User: "Test all forms for data persistence in blueprint"

→ Read .env, create reports/phase-3/
→ Open Playwright, login to app
→ Navigate to Blueprint section
→ DISCOVER: snapshot each form, list real form names and field types
→ Build checklist with actual form names (e.g., "Patient Demographics", "Insurance Info")
→ Write state file, activate Ralph Loop
→ Loop tests each form: fill → save → reload → verify persistence
```

### Example 2: Full QA run
```
User: "Full QA test on the app"

→ Open app, login
→ DISCOVER: navigate through all sections, list every page/feature
→ Build comprehensive checklist from real app structure
→ Activate Ralph Loop with ~60 iterations
```

### Example 3: Quick smoke test
```
User: "Quick smoke test"

→ Open app, login
→ DISCOVER: check main pages load, key features exist
→ Build 8-item checklist of critical paths
→ Activate Ralph Loop with ~12 iterations
```

### Example 4: Regression (ONLY when user asks to re-check old bugs)
```
User: "Check if the bugs from phase 1 and 2 are fixed"

→ Read old bug reports (REGRESSION mode — user explicitly asked)
→ Open app, login
→ Build checklist with one item per known bug
→ Activate Ralph Loop
```

## After Completion

When the Ralph Loop finishes (completion promise or max iterations):

1. Read `PROGRESS-TRACKER.md` — count completed vs skipped
2. Read `testing-summary.md` — review all findings
3. List `bug-reports/` — check new bugs found
4. Browse `screenshots/` — visual evidence
5. Report results to the user with key statistics
6. **Run report-consolidator** to update `MASTER-INDEX.md`, `MASTER-BUG-REGISTRY.md`, and `DASHBOARD.md` — this consolidates results from this run with all previous phases

## Specific references

* **Ralph Loop prompt patterns** [references/ralph-loop-patterns.md](references/ralph-loop-patterns.md)
* **Test checklist templates** [references/test-templates.md](references/test-templates.md)
* **Bug report template** [references/bug-report-template.md](references/bug-report-template.md)
