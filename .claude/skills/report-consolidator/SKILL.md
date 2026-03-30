---
name: report-consolidator
description: >
  Consolidates QA testing reports from all phase folders into a master index,
  bug registry, and dashboard. Use after completing a Ralph Loop testing session,
  or anytime to get a unified view of all testing progress, bugs, and app health.
  Trigger on: "consolidate reports", "update master index", "bug registry",
  "testing dashboard", "show all bugs", "what's the current state of the app",
  "testing overview", "organize reports", "master report".
---

# Report Consolidator

Scans all phase folders in `reports/` and produces three master documents that give you a unified view across every testing session.

## Output Files

| File | Purpose |
|------|---------|
| `reports/MASTER-INDEX.md` | Table of all phases with dates, scope, status, test counts, bug counts |
| `reports/MASTER-BUG-REGISTRY.md` | Every bug from every phase — global IDs, lifecycle tracking, deduplication |
| `reports/DASHBOARD.md` | Current app health score, test coverage map, bug trends, recommendations |

## When to Run

- After any Ralph Loop session completes
- After manual testing sessions
- Anytime you want a current snapshot of all testing progress
- Before planning what to test next

## Workflow

### Step 1: Discover All Phase Folders

List all directories in `reports/`:

```bash
ls -d reports/*/
```

Exclude non-phase items (files at root level like MASTER-INDEX.md, DASHBOARD.md, etc.).

Sort folders chronologically by modification time. For each folder, determine status:
- **COMPLETE**: Has a `completion-report.md` or `*COMPLETION*` file, or PROGRESS-TRACKER.md with all items `[x]`
- **IN-PROGRESS**: Has files but no completion report, or PROGRESS-TRACKER.md with unchecked `[ ]` items
- **CANCELLED**: Has very few files, or PROGRESS-TRACKER.md with many `[SKIP]` items

### Step 2: Parse Each Phase

For each phase folder, find and read files using **flexible matching** (formats vary between phases):

**Summary files** (try in order, read first one found):
- `*SUMMARY*` or `*summary*`
- `*COMPLETION*` or `*completion*`
- `testing-summary.md`
- `completion-report.md`

**Index files**:
- `*INDEX*` or `*index*` or `index.md`

**Progress tracker**:
- `PROGRESS-TRACKER.md`

**Extract from each phase:**
- Phase name (directory name)
- Date (parse from content: `**Date**:`, `Date:`, or file modification date)
- Scope/focus (from testing plan or summary first paragraph)
- Test count (count checklist items, or parse from "X test cases")
- Pass rate (count `[x]` vs total, or parse from "X% pass rate")
- Bug count (count files in `bug-reports/` directory)

### Step 3: Parse All Bug Reports

For each phase, scan `bug-reports/*.md`. Parse each file to extract:

| Field | How to find |
|-------|-------------|
| Local ID | From filename (`BUG-001-...`) or heading (`# BUG-001:`) |
| Title | From `# BUG-NNN: Title` heading |
| Severity | From `**Severity**:` line — normalize to CRITICAL/HIGH/MEDIUM/LOW |
| Status | From `**Status**:` line — normalize to OPEN/CONFIRMED/FIXED/VERIFIED/WONT-FIX |
| Section | From `**Section**:`, `**Area**:`, or `**Form(s) Affected**:` |
| Date | From `**Date**:` or `**Date Reported**:` |

**Severity normalization:**
- "CRITICAL", "critical" → CRITICAL
- "HIGH", "high", "High Severity" → HIGH
- "MEDIUM", "medium", "MEDIUM-HIGH" → MEDIUM
- "LOW", "low" → LOW

**Status normalization:**
- "NEW", "new", "Open", "OPEN" → OPEN
- "CONFIRMED", "confirmed", "Reproducible" → CONFIRMED
- "FIXED", "fixed", "Resolved" → FIXED
- "VERIFIED", "verified", "Closed" → VERIFIED
- "WONT-FIX", "wont-fix", "Won't Fix" → WONT-FIX

### Step 4: Assign Global Bug IDs

**If `reports/MASTER-BUG-REGISTRY.md` already exists:**
1. Read it and extract existing global ID mappings: `GLOBAL-BUG-NNN → (phase, local_id)`
2. Match each discovered bug by its `(phase, local_id)` tuple
3. Preserve existing global IDs for known bugs
4. Assign next available global ID to newly discovered bugs

**If no existing registry:**
1. Assign GLOBAL-BUG-001, 002, etc. in order of phase (oldest first), then by local ID within each phase

### Step 5: Deduplicate Bugs

For each bug, compare against all other bugs and add deduplication notes:

**Signals for potential duplicate:**
- Title words overlap 70%+ (excluding common words: "do", "not", "the", "is", "in", "a")
- Same section/area affected
- Same field type or component mentioned
- Bug report explicitly references another bug

**Output in "Dedup Notes" column:**
- `"Unique"` — no duplicates detected
- `"Likely same as GLOBAL-BUG-003 (both affect numeric field persistence)"` — potential duplicate
- `"Regression of GLOBAL-BUG-001"` — same bug re-found in a later phase
- `"Related to GLOBAL-BUG-005 (same field-type persistence pattern)"` — related but distinct

**Important:** Do NOT auto-merge. Only flag for human review.

### Step 6: Generate MASTER-INDEX.md

Use template from [references/master-index-template.md](references/master-index-template.md).

Write to `reports/MASTER-INDEX.md`.

### Step 7: Generate MASTER-BUG-REGISTRY.md

Use template from [references/master-bug-registry-template.md](references/master-bug-registry-template.md).

Write to `reports/MASTER-BUG-REGISTRY.md`.

### Step 8: Generate DASHBOARD.md

Use template from [references/dashboard-template.md](references/dashboard-template.md).

**Health Score Rubric:**
- 10: No open bugs, all areas tested, all pass
- 8-9: Minor bugs only (LOW/MEDIUM), good coverage
- 6-7: Some HIGH bugs, partial coverage
- 4-5: CRITICAL bugs exist, significant gaps
- 1-3: Multiple CRITICAL bugs, minimal coverage, app not production-ready

Write to `reports/DASHBOARD.md`.

### Step 9: Report to User

After generating all three files, summarize:
- How many phases were scanned
- Total bugs in registry (new since last consolidation)
- Current health score
- Top recommendation for next testing focus

## Handling Edge Cases

**Partial/cancelled phases:**
- Still include in index with status IN-PROGRESS or CANCELLED
- Include any bugs found during partial run
- Note incomplete coverage in dashboard

**Phases with no bugs:**
- Include in index with bugs = 0
- Skip in bug registry tables

**Re-running (idempotency):**
- Always overwrites MASTER-INDEX.md, MASTER-BUG-REGISTRY.md, DASHBOARD.md
- Global bug IDs preserved by reading existing registry first
- Safe to run as many times as needed

**Inconsistent formats:**
- Use flexible pattern matching, not exact string matching
- Try multiple field label patterns for each data point
- If a field can't be parsed, use "Unknown" and note it

## Examples

### Example 1: After a Ralph Loop session
```
User: "consolidate the reports"

→ Scans reports/ directory
→ Finds phase-1, phase-2, phase-3 (new from Ralph Loop)
→ Parses 3 phases, 8 total bugs
→ Generates MASTER-INDEX.md, MASTER-BUG-REGISTRY.md, DASHBOARD.md
→ Reports: "Consolidated 3 phases. 8 bugs total (2 new). Health score: 5/10."
```

### Example 2: Quick status check
```
User: "what's the current state of testing?"

→ Reads existing DASHBOARD.md if recent, or regenerates
→ Shows health score, open bug count, coverage gaps
→ Recommends next testing focus
```

### Example 3: Bug overview
```
User: "show me all the bugs across all phases"

→ Reads or regenerates MASTER-BUG-REGISTRY.md
→ Shows active bugs table with global IDs
→ Highlights duplicates and patterns
```

## References

* **Master index template** [references/master-index-template.md](references/master-index-template.md)
* **Bug registry template** [references/master-bug-registry-template.md](references/master-bug-registry-template.md)
* **Dashboard template** [references/dashboard-template.md](references/dashboard-template.md)
