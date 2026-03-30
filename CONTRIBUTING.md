# Contributing

Keep the repository publishable.

## Before Opening A PR

1. Run `npm run preflight`.
2. Confirm no real credentials or private URLs were added.
3. Confirm generated files under `reports/runs/` are not included.
4. Keep examples synthetic. Use placeholder accounts, tenants, paths, and hostnames.

## Implementation Rules

- Do not hardcode credentials in scripts or docs.
- Do not commit local `.env` files.
- Do not commit local Claude Code state files.
- Do not commit Playwright caches, traces, or browser output unless sanitized and intentionally added.

## Script Changes

When changing scripts in `scripts/`, prefer:

- Relative paths
- Environment-based configuration
- Generic selectors and examples
- Small JSON outputs that are safe to inspect locally
