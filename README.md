# Agent QA Template

Reusable scaffold for agent-driven QA testing with Playwright and Claude Code skills.

This repository is intentionally stripped of private credentials, customer data, generated reports, and local runtime state so it can be published safely. The `.claude/skills/` directory remains as the reusable workflow layer; the `scripts/` directory contains generic Node scripts that rely on environment variables instead of hardcoded app details.

## Prerequisites

- **Node.js >= 20** — required to run the scripts and install dependencies
- **[Claude Code](https://docs.anthropic.com/en/docs/claude-code)** — required for the autonomous QA skills (Ralph Loop, playwright-cli, report consolidation). The Node scripts in `scripts/` work standalone, but the skills that power long-running autonomous testing sessions need Claude Code installed.

## What Is Included

| Layer | What it does | Requires Claude Code? |
|-------|-------------|----------------------|
| [`.claude/skills/`](./.claude/skills) | Autonomous QA workflows — hours-long testing sessions, structured bug reporting, report consolidation | Yes |
| [`scripts/`](./scripts) | Generic Playwright utilities — login smoke test, page discovery, preflight checks | No |

## Quick Start

1. Install dependencies (this also installs Playwright's Chromium browser):

   ```bash
   npm install
   ```

2. Create your local env file:

   ```bash
   cp .env.example .env
   ```

3. Fill in your app values in `.env`. At minimum you need `APP_BASE_URL`, `APP_LOGIN_EMAIL`, and `APP_LOGIN_PASSWORD`. Scripts will exit with a clear error if required variables are missing.

4. Run a smoke login:

   ```bash
   npm run login:smoke
   ```

5. Run a basic discovery pass:

   ```bash
   npm run discover
   ```

6. Run the open-source preflight check before publishing or opening a PR:

   ```bash
   npm run preflight
   ```

## Claude Code Skills

The skill files in [`.claude/skills/`](./.claude/skills) are the core of this project. They provide autonomous, hours-long QA testing powered by Claude Code and Ralph Loop.

| Skill | Purpose |
|-------|---------|
| `playwright-cli` | Browser automation — navigate, click, fill forms, take screenshots |
| `qa-ralph-runner` | Orchestrate multi-hour autonomous QA sessions via Ralph Loop |
| `report-consolidator` | Merge results from all testing phases into master reports and dashboards |
| `file-organization` | Enforce consistent directory structure for reports and artifacts |

To use the skills, open this project in Claude Code and describe what you want to test in plain English (e.g., "test all forms for data persistence"). The skills activate automatically based on your request.

The `.claude/settings.json` file enables the `ralph-loop` and `skill-creator` plugins. Claude Code loads these automatically when it detects the settings file — no manual plugin install is needed.

## Environment Variables

See [`.env.example`](./.env.example).

Required:

- `APP_BASE_URL`
- `APP_LOGIN_EMAIL`
- `APP_LOGIN_PASSWORD`

Optional:

- `APP_LOGIN_URL`
- `APP_TENANT`
- `APP_DISCOVERY_PATHS`
- `PW_HEADLESS`
- `PW_SLOW_MO`
- `REPORTS_DIR`

## Repo Layout

```text
.claude/skills/     Claude Code workflow skills (requires Claude Code)
reports/            Generated output guidance and local run artifacts
scripts/            Generic Playwright utilities and QA runners (standalone)
```

## Generated Output

Local script output is written under `reports/runs/` by default and ignored by git. Treat those files as sensitive unless you have explicitly sanitized them.

## Publishing Checklist

Run `npm run preflight` and confirm:

- No real `.env` file is present
- No generated `reports/runs/` output is present
- No local Claude loop state is present
- No local Playwright cache/output is present

## License

ISC. See [LICENSE](./LICENSE).
